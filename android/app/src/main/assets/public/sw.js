/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "4213a221f0e403e218c3325bc3ba6ba1"
  }, {
    "url": "pwa-512x512.png",
    "revision": "d6c632989d47c91e03b0633c86de505d"
  }, {
    "url": "pwa-192x192.png",
    "revision": "17b5de120ca385c62e8168452bb9889c"
  }, {
    "url": "index.html",
    "revision": "b5b1b7de356525e99a102903a6a732de"
  }, {
    "url": "icon.svg",
    "revision": "64c82f35ff1117308d955043a613b8a1"
  }, {
    "url": "favicon.ico",
    "revision": "79785334a5ba2397af5576f17736797d"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "692ba9acd99629a19fe1e67f80185128"
  }, {
    "url": "app-logo.png",
    "revision": "ffda866dafe0e1a7ebcb63f9066b3bd5"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/web-DuvcsgRa.js",
    "revision": null
  }, {
    "url": "assets/web-DRfU43il.js",
    "revision": null
  }, {
    "url": "assets/web-BToh9XHw.js",
    "revision": null
  }, {
    "url": "assets/web-BLeGcdZG.js",
    "revision": null
  }, {
    "url": "assets/index-Cc0VleW5.css",
    "revision": null
  }, {
    "url": "assets/index-3DxpApi3.js",
    "revision": null
  }, {
    "url": "assets/aistudio/image_f62f415a.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_348e496e.png",
    "revision": null
  }, {
    "url": "assets/aistudio/file_00000000b7688211a70286ff31e86269_31fadadc.png",
    "revision": null
  }, {
    "url": "app-logo.png",
    "revision": "ffda866dafe0e1a7ebcb63f9066b3bd5"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "692ba9acd99629a19fe1e67f80185128"
  }, {
    "url": "favicon.ico",
    "revision": "79785334a5ba2397af5576f17736797d"
  }, {
    "url": "pwa-192x192.png",
    "revision": "17b5de120ca385c62e8168452bb9889c"
  }, {
    "url": "pwa-512x512.png",
    "revision": "d6c632989d47c91e03b0633c86de505d"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "4213a221f0e403e218c3325bc3ba6ba1"
  }, {
    "url": "manifest.webmanifest",
    "revision": "5e31862b57dee7ca48d3ecb797428421"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api\//, /^\/live-translate/]
  }));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
