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
    "revision": "881f0291ab39c4f47a24f1c8a03a5c8c"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8dbc99e014b3ba8085da03a584ccb599"
  }, {
    "url": "pwa-192x192.png",
    "revision": "40850374ab3b95518ca8fb798d2372f1"
  }, {
    "url": "index.html",
    "revision": "17d3399aed9b38e3aa92cfa03c3ed71f"
  }, {
    "url": "icon.svg",
    "revision": "64c82f35ff1117308d955043a613b8a1"
  }, {
    "url": "favicon.ico",
    "revision": "ac6b9676073304a05dbd5380b21e9d9b"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "b44863cb9ef9543580fe86da99d34b46"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/web-aGdn_030.js",
    "revision": null
  }, {
    "url": "assets/web-DDok99PI.js",
    "revision": null
  }, {
    "url": "assets/web-CfJlF-bF.js",
    "revision": null
  }, {
    "url": "assets/web-CDFJ4hxz.js",
    "revision": null
  }, {
    "url": "assets/index-h84pfxb3.js",
    "revision": null
  }, {
    "url": "assets/index-D3vTBbvd.css",
    "revision": null
  }, {
    "url": "assets/aistudio/image_f62f415a.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_348e496e.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "b44863cb9ef9543580fe86da99d34b46"
  }, {
    "url": "favicon.ico",
    "revision": "ac6b9676073304a05dbd5380b21e9d9b"
  }, {
    "url": "icon.svg",
    "revision": "64c82f35ff1117308d955043a613b8a1"
  }, {
    "url": "pwa-192x192.png",
    "revision": "40850374ab3b95518ca8fb798d2372f1"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8dbc99e014b3ba8085da03a584ccb599"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "881f0291ab39c4f47a24f1c8a03a5c8c"
  }, {
    "url": "manifest.webmanifest",
    "revision": "e8ad89b520a66b1f8e804737ddf4b924"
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
