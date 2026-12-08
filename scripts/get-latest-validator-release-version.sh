#!/usr/bin/env bash
# Prints the newest stable Agave release on the line below. Transaction version 1 needs v4.2.0 or later: older RPCs
# reject any transaction over 1232 bytes before decoding it.
RELEASE_LINE_PREFIX="v4.4."
(
    set -e
    version=$(RELEASE_LINE_PREFIX="$RELEASE_LINE_PREFIX" node -e '
      const headers = { "User-Agent": "wallet-ui-ci" };
      // Unauthenticated calls share a tiny rate limit per runner IP; the Actions token lifts it.
      if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      fetch("https://api.github.com/repos/anza-xyz/agave/releases?per_page=100", { headers })
        .then(async (res) => {
          const releases = await res.json();
          if (!Array.isArray(releases)) {
            throw new Error(`Unexpected GitHub releases response: ${JSON.stringify(releases)}`);
          }
          const match = releases.find((r) => !r.prerelease && r.tag_name.startsWith(process.env.RELEASE_LINE_PREFIX));
          if (!match) throw new Error(`No stable ${process.env.RELEASE_LINE_PREFIX}x release found`);
          console.log(match.tag_name);
        })
        .catch((e) => { console.error(e.message); process.exit(1); });
    ')
    if [ -z "$version" ]; then
      exit 3
    fi
    echo "$version"
)
errorCode=$?
if [ $errorCode -ne 0 ]; then
  # Bust the cache with a timestamp if no version could be found.
  echo $(date +%s)
fi
