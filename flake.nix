{
  description = "dev shell";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    { nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = nixpkgs.legacyPackages.${system};

        commands =
          pkgs.lib.mapAttrsToList
            (
              name: script:
              pkgs.writeShellScriptBin name ''
                set -e
                cd "$(git rev-parse --show-toplevel)"
                ${script}
              ''
            )
            {
              dev = ''exec process-compose up --no-server "$@"'';
              check = "npm run check";
              fix = "npm run fix";
              db-up = "npm run db:start";
              db-down = "npm run db:stop";
              db-reset = "npm run db:reset && npm run db:types";
              db-check = "npm run db:test && npm run db:test:auth";
            };
      in
      {
        devShells.default = pkgs.mkShellNoCC {
          packages =
            with pkgs;
            [
              nodejs_24
              (lib.getBin postgresql_17)
              process-compose
              python3
              uv
            ]
            ++ commands;

          UV_PYTHON_DOWNLOADS = "never";
        };
      }
    );
}
