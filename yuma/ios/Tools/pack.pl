#!/usr/bin/perl
# Offline WebKit build. Only the static named imports used by Yuma are supported.
use strict;
use warnings;
use File::Copy qw(copy);
use File::Path qw(make_path);
use MIME::Base64 qw(encode_base64);
my ($src,$out)=@ARGV;
die "Usage: pack.pl dist output\n" unless $src && $out && -f "$src/app.js";
sub read_source {
    my ($name)=@_;
    open my $file, '<:raw', "$src/$name" or die "$name: $!";
    local $/;
    return scalar <$file>;
}
sub write_output {
    my ($name,$data)=@_;
    open my $file, '>:raw', "$out/$name" or die "$name: $!";
    print $file $data or die $!;
    close $file or die $!;
}
my (%visiting,%symbols);
my $bundle="(function(){\n'use strict';\nconst modules=Object.create(null);\n";
sub link_module;
sub bindings {
    my ($names,$file)=@_;
    link_module($file);
    my @list=split /\s*,\s*/, $names;
    for (@list) {
        s/^\s+|\s+$//g;
        my ($from,$alias)=/^(\w+)(?:\s+as\s+(\w+))?$/ or die "Bad import $_";
        die "Missing export $file: $from" unless $symbols{$file}{$from};
        $_=defined $alias ? "$from:$alias" : $from;
    }
    return 'const {'.join(',',@list)."}=modules['$file'];";
}
sub link_module {
    my ($name)=@_;
    return if exists $symbols{$name};
    die "Import cycle at $name" if $visiting{$name}++;
    my $code=read_source($name);
    $code =~ s!^import[ ]+\{([^}]+)\}[ ]+from[ ]+['"]\./([\w-]+\.js)['"];?[ \t]*$!bindings($1,$2)!gme;
    my @exports=($code =~ /^export (?:const|(?:async )?function) (\w+)/mg);
    push @exports,($code =~ /^export \{(\w+)\};?$/mg);
    $code =~ s/^export \{\w+\};?$//mg;
    $code =~ s/^export (?=const |(?:async )?function )//mg;
    die "Unsupported module syntax in $name" if $code =~ /^\s*(?:export|import)\b/m;
    $symbols{$name}={map {$_=>1} @exports};
    $bundle.="modules['$name']=(()=>{\n$code\n;return {".join(',',@exports)."};\n})();\n";
}
# Same-origin data URLs allow canvas export even with file URL isolation.
$bundle.="window.__yumaCards=Object.create(null);\n";
for my $name (qw(mini0 mini1)) {
    my $image=encode_base64(read_source("assets/$name.webp"),'');
    $bundle.="window.__yumaCards['$name']='data:image/webp;base64,$image';\n";
}
link_module('app.js');
my $html=read_source('index.html');
$html =~ s!<script type="module" src="app.js"></script>!<script src="bundle.js"></script>! or die "Entry point missing";
$html =~ s!<link rel="manifest"[^>]*>!!;
make_path("$out/assets");
for my $directory ('','assets/') {
    opendir my $dh, "$src/$directory" or die $!;
    while (my $f=readdir $dh) {
        next unless $f =~ /^[\w.-]+\.(?:css|png|webp|woff2?|txt|svg|jpg|jpeg|webm|mp4)$/i;
        copy("$src/$directory$f","$out/$directory$f") or die "$f: $!";
    }
}
write_output('bundle.js',$bundle."})();\n");
write_output('index.html',$html);
print "Yuma: ".scalar(keys %symbols)." modules bundled\n";
