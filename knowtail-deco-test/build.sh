#!/bin/sh
# The first demo (28.5 s, the recorded voice) now builds from its self-contained copy in style/demo/.
# The long cut with the synthetic voice: build2.sh.
exec sh "$(cd "$(dirname "$0")" && pwd)/style/demo/build.sh" "$@"
