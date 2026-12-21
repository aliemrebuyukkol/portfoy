import StoreKit

@MainActor
final class PlusStore {
    private enum Plan: String, CaseIterable {
        case annual, monthly, weekly

        var productID: String { "com.buyukkol.yuma.plus." + rawValue }
        // These are guardrails for the U.S. storefront, never fallback display prices.
        var usCents: Decimal {
            switch self {
            case .annual: return 2499
            case .monthly: return 499
            case .weekly: return 199
            }
        }

        var unit: Product.SubscriptionPeriod.Unit {
            switch self {
            case .annual: return .year
            case .monthly: return .month
            case .weekly: return .week
            }
        }
    }

    private struct Offer {
        let plan: Plan
        let product: Product
        let intro: String

        var payload: [String: Any] {
            ["id": plan.rawValue, "price": product.displayPrice,
             "amount": NSDecimalNumber(decimal: product.price),
             "currency": product.priceFormatStyle.currencyCode, "intro": intro]
        }

        func matches(_ previous: Offer) -> Bool {
            product.id == previous.product.id && product.price == previous.product.price &&
            product.priceFormatStyle.currencyCode == previous.product.priceFormatStyle.currencyCode &&
            product.displayPrice == previous.product.displayPrice && intro == previous.intro
        }
    }

    // The original non-consumable remains restorable but isn't offered for sale.
    private static let lifetime = "com.buyukkol.yuma.plus.lifetime"
    var notify: ((Bool, [[String: Any]], String) -> Void)?
    private var observers: [Task<Void, Never>] = []
    private var displayed: [Offer] = []
    private var busy = false
    private var revision = 0

    init() {
        observers.append(Task { [weak self] in
            for await result in Transaction.updates {
                guard case .verified(let transaction) = result, Self.recognizes(transaction) else { continue }
                await self?.refresh()
                await transaction.finish()
            }
        })
        // Expiration and billing grace changes need not produce a purchase.
        observers.append(Task { [weak self] in
            for await status in Product.SubscriptionInfo.Status.updates {
                guard case .verified(let transaction) = status.transaction,
                      Self.recognizes(transaction) else { continue }
                await self?.refresh()
            }
        })
    }

    deinit { observers.forEach { $0.cancel() } }

    private static func recognizes(_ item: Transaction) -> Bool {
        if item.productID == lifetime { return item.productType == .nonConsumable }
        return item.productType == .autoRenewable && Plan.allCases.contains { $0.productID == item.productID }
    }

    private func hasAccess() async -> Bool {
        // StoreKit includes active subscriptions and subscriptions in grace, not expired ones.
        for await result in Transaction.currentEntitlements {
            if case .verified(let item) = result, Self.recognizes(item),
               item.revocationDate == nil, !item.isUpgraded { return true }
        }
        return false
    }

    private func catalog() async throws -> [Offer] {
        let products = try await Product.products(for: Plan.allCases.map { $0.productID })
        let groups = Set(products.compactMap { $0.subscription?.subscriptionGroupID })
        guard groups.count == 1, let group = groups.first else { return [] }
        let eligible = await Product.SubscriptionInfo.isEligibleForIntroOffer(for: group)
        let us = await Storefront.current?.countryCode == "USA"
        return Plan.allCases.compactMap { plan -> Offer? in
            guard let product = products.first(where: { $0.id == plan.productID }),
                  product.type == .autoRenewable, product.price > 0,
                  let subscription = product.subscription,
                  subscription.subscriptionPeriod.value == 1,
                  subscription.subscriptionPeriod.unit == plan.unit else { return nil }
            if us && (product.priceFormatStyle.currencyCode != "USD" || product.price * 100 != plan.usCents) {
                return nil
            }
            var intro = ""
            if eligible, let offer = subscription.introductoryOffer {
                // Only one paid calendar month is described by the paywall.
                guard offer.type == .introductory, offer.paymentMode == .payUpFront,
                      offer.periodCount == 1, offer.period.unit == .month, offer.period.value == 1,
                      offer.price > 0, !us || offer.price * 100 == 99 else { return nil }
                intro = offer.displayPrice
            }
            return Offer(plan: plan, product: product, intro: intro)
        }
    }

    func refresh(message: String = "") async {
        guard !busy else { return }
        revision += 1
        let current = revision
        let owned = await hasAccess()
        guard revision == current else { return }
        let offers = owned ? [] : (try? await catalog()) ?? []
        guard revision == current else { return }
        publish(owned: owned, offers: offers, message: message)
    }

    private func publish(owned: Bool, offers: [Offer], message: String) {
        displayed = owned ? [] : offers
        let unavailable = NSLocalizedString("store.unavailable", comment: "")
        let status = message.isEmpty && offers.isEmpty ? unavailable : message
        notify?(owned, displayed.map { $0.payload }, owned ? "" : status)
    }

    private func purchase(_ product: Product) async throws -> (Transaction?, String) {
        switch try await product.purchase() {
        case .success(.verified(let transaction))
            where transaction.productID == product.id && Self.recognizes(transaction) &&
                  transaction.revocationDate == nil && !transaction.isUpgraded:
            return (transaction, "")
        case .pending: return (nil, NSLocalizedString("store.pending", comment: ""))
        case .userCancelled: return (nil, NSLocalizedString("store.cancelled", comment: ""))
        default: return (nil, NSLocalizedString("store.unverified", comment: ""))
        }
    }

    func handle(_ event: String, plan: String?, price: String?, intro: String?) async {
        guard !busy else { return }
        busy = true
        revision += 1
        var message = ""
        var purchased: Transaction?
        var offers: [Offer] = []
        do {
            if event == "syncPlus" {
                try await AppStore.sync()
                message = NSLocalizedString("store.syncEmpty", comment: "")
            }
            if !(await hasAccess()) {
                offers = try await catalog()
                if event == "purchase", !(await hasAccess()) {
                    if let selected = offers.first(where: { $0.plan.rawValue == plan }),
                       displayed.contains(where: { selected.matches($0) }),
                       selected.product.displayPrice == price, selected.intro == intro {
                        (purchased, message) = try await purchase(selected.product)
                    } else {
                        message = NSLocalizedString("store.offerChanged", comment: "")
                    }
                }
            }
        } catch { message = NSLocalizedString("store.networkError", comment: "") }
        let owned = await hasAccess()
        busy = false
        publish(owned: owned, offers: offers, message: message)
        await purchased?.finish()
    }
}
