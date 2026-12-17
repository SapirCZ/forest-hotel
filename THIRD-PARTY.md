# Offline English speech dependencies

* vosk.js is the browser distribution of vosk-browser 0.0.8 by Ciaran O'Reilly and contributors (https://github.com/ccoreilly/vosk-browser, https://registry.npmjs.org/vosk-browser/-/vosk-browser-0.0.8.tgz). It includes a WebAssembly build of Vosk. Local change: the worker uses in-memory storage instead of mounting IDBFS, avoiding persistence of a second extracted model.
* english-015.tar.gz contains the original English speech data from vosk-model-small-en-us-0.15, Copyright 2020 Alpha Cephei Inc. Source https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip (SHA-256 30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498). Files are repackaged as a gzip-compressed tar archive with the root directory named model. No weights were changed.
* Both are distributed under the Apache License, Version 2.0. See [Apache-2.0.txt](Apache-2.0.txt). The book illustrations and game content are separate from these dependencies.
