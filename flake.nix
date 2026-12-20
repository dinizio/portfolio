{
  description = "Portfolio Next.js application";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { nixpkgs, ... }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in {
      packages = forAllSystems (pkgs:
        let
          font = pkgs.fetchurl {
            url = "https://raw.githubusercontent.com/google/fonts/99c71a05dd6b9e1224bd42d3ecef52ad91f72f65/ofl/ebgaramond/EBGaramond%5Bwght%5D.ttf";
            name = "eb-garamond.ttf";
            sha256 = "09wh6vjj0iflajwh17m8xp94g2qv9dd9mxasqxfrwmvd5zwi55gg";
          };
          app = pkgs.buildNpmPackage {
            pname = "portfolio";
            version = "0.1.0";
            src = ./.;
            npmDepsHash = "sha256-80VFa6qQluOvFiTnUnraFknUDV2pQ1OFEXIT3f/7F0o=";
            postPatch = ''
              cp ${font} src/app/eb-garamond.ttf
              substituteInPlace src/app/layout.tsx \
                --replace-fail 'import { EB_Garamond } from "next/font/google";' 'import localFont from "next/font/local";' \
                --replace-fail 'const ebGaramond = EB_Garamond({' 'const ebGaramond = localFont({' \
                --replace-fail '  subsets: ["latin"],' '  src: "./eb-garamond.ttf", weight: "400 800",'
            '';
            installPhase = ''
              runHook preInstall
              mkdir -p $out/share/portfolio $out/bin
              cp -r .next node_modules package.json next.config.ts $out/share/portfolio/
              mkdir -p $out/share/portfolio/src/features/blog
              cp -r src/features/blog/content $out/share/portfolio/src/features/blog/
              if [ -d public ]; then cp -r public $out/share/portfolio/; fi
              mkdir -p $out/share/portfolio/.next/cache
              ln -s ../share/portfolio/node_modules/next/dist/bin/next $out/bin/portfolio
              runHook postInstall
            '';
          };
        in { default = app; portfolio = app; });
    };
}
