# Changelog

## [2.0.0](https://github.com/diplodoc-platform/vsc/compare/v1.8.7...v2.0.0) (2026-12-25)


### ⚠ BREAKING CHANGES

* the editor integrations now target Markdown Editor 16 and UIKit 8. Custom nodes use the v16 extension API and validation runs on Transform 5 and yfmlint 2.

### Features

* migrate to UIKit 8 and Markdown Editor 16 ([#288](https://github.com/diplodoc-platform/vsc/issues/288)) ([f932d10](https://github.com/diplodoc-platform/vsc/commit/f932d10c1bf89f05e060c55f656ee52e5e5ccb98))

## [1.8.7](https://github.com/diplodoc-platform/vsc/compare/v1.8.6...v1.8.7) (2026-12-24)


### Bug Fixes

* avoid workspace-wide YAML reads during orphan detection ([#286](https://github.com/diplodoc-platform/vsc/issues/286)) ([5959531](https://github.com/diplodoc-platform/vsc/commit/59595311d7a2a3ec865fde637eb4320c10947071))

## [1.8.6](https://github.com/diplodoc-platform/vsc/compare/v1.8.5...v1.8.6) (2026-12-21)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.16.0 ([#282](https://github.com/diplodoc-platform/vsc/issues/282)) ([c30dc0c](https://github.com/diplodoc-platform/vsc/commit/c30dc0cd038fa9daaaad7ee8e8013aba516bd82e))

## [1.8.5](https://github.com/diplodoc-platform/vsc/compare/v1.8.4...v1.8.5) (2026-12-14)


### Bug Fixes

* set the working directory for project initialization ([#280](https://github.com/diplodoc-platform/vsc/issues/280)) ([d9530e8](https://github.com/diplodoc-platform/vsc/commit/d9530e8eaf3d116a6be6bb3ece41bc178c18a674))

## [1.8.4](https://github.com/diplodoc-platform/vsc/compare/v1.8.3...v1.8.4) (2026-12-04)


### Bug Fixes

* add orphaned pages to the root TOC items ([#277](https://github.com/diplodoc-platform/vsc/issues/277)) ([2f15fbf](https://github.com/diplodoc-platform/vsc/commit/2f15fbf24b6a17c810b2d3251ef72f150ca3c14c))

## [1.8.3](https://github.com/diplodoc-platform/vsc/compare/v1.8.2...v1.8.3) (2026-12-01)


### Bug Fixes

* fixed included errors ([#275](https://github.com/diplodoc-platform/vsc/issues/275)) ([165dea9](https://github.com/diplodoc-platform/vsc/commit/165dea9e927fb8d2108e1abccc3adf8a7a7f5bd5))

## [1.8.2](https://github.com/diplodoc-platform/vsc/compare/v1.8.1...v1.8.2) (2026-11-30)


### Bug Fixes

* fixed fake presets errors ([#273](https://github.com/diplodoc-platform/vsc/issues/273)) ([6c57769](https://github.com/diplodoc-platform/vsc/commit/6c577697de483bd4a57da0bba4a24522161dca24))

## [1.8.1](https://github.com/diplodoc-platform/vsc/compare/v1.8.0...v1.8.1) (2026-11-28)


### Bug Fixes

* fixed the detection of missing links ([#271](https://github.com/diplodoc-platform/vsc/issues/271)) ([3c2b0ff](https://github.com/diplodoc-platform/vsc/commit/3c2b0ff8b43be2069b750a89a06494a393327670))

## [1.8.0](https://github.com/diplodoc-platform/vsc/compare/v1.7.1...v1.8.0) (2026-11-17)


### Features

* **vsc:** support code directives #DOCSTOOLS-6865 ([fec9b30](https://github.com/diplodoc-platform/vsc/commit/fec9b30773342cd4f21da39c72feb343cb43ab7d))

## [1.7.1](https://github.com/diplodoc-platform/vsc/compare/v1.7.0...v1.7.1) (2026-11-05)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.12.0 ([#265](https://github.com/diplodoc-platform/vsc/issues/265)) ([4f7ba6d](https://github.com/diplodoc-platform/vsc/commit/4f7ba6d5dd4a56b202d38106ccdac240ac7a77d0))

## [1.7.0](https://github.com/diplodoc-platform/vsc/compare/v1.6.5...v1.7.0) (2026-10-28)


### Features

* **telemetry:** report saved document diagnostics ([#263](https://github.com/diplodoc-platform/vsc/issues/263)) ([ea1d756](https://github.com/diplodoc-platform/vsc/commit/ea1d756779297a047ba50b87b2a1a181d3ddd55d))

## [1.6.5](https://github.com/diplodoc-platform/vsc/compare/v1.6.4...v1.6.5) (2026-10-28)


### Bug Fixes

* **telemetry:** forward collector events to Monium ([#261](https://github.com/diplodoc-platform/vsc/issues/261)) ([86177f1](https://github.com/diplodoc-platform/vsc/commit/86177f187c68c98360119120e23f2a4c2db10245))

## [1.6.4](https://github.com/diplodoc-platform/vsc/compare/v1.6.3...v1.6.4) (2026-10-28)


### Bug Fixes

* **deps:** Update @diplodoc/transform@4.78.11, @diplodoc/yfmlint@1.11.0 ([b01ad29](https://github.com/diplodoc-platform/vsc/commit/b01ad2948d7875bf36be468b683106bc7d2db66a))

## [1.6.3](https://github.com/diplodoc-platform/vsc/compare/v1.6.2...v1.6.3) (2026-10-21)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.11.0 ([#250](https://github.com/diplodoc-platform/vsc/issues/250)) ([68afe2c](https://github.com/diplodoc-platform/vsc/commit/68afe2cb9642b12e83e1da1ce57f01721eade1de))

## [1.6.2](https://github.com/diplodoc-platform/vsc/compare/v1.6.1...v1.6.2) (2026-09-29)


### Bug Fixes

* fixed openapi index validation ([#248](https://github.com/diplodoc-platform/vsc/issues/248)) ([95c4e7a](https://github.com/diplodoc-platform/vsc/commit/95c4e7a82a915a5ee55eb6072ea7fa9a993a5dbc))

## [1.6.1](https://github.com/diplodoc-platform/vsc/compare/v1.6.0...v1.6.1) (2026-09-24)


### Bug Fixes

* Yfm -&gt; YFM ([#246](https://github.com/diplodoc-platform/vsc/issues/246)) ([49faaa7](https://github.com/diplodoc-platform/vsc/commit/49faaa71d573196e2fdfbb98f6cc187258cfb076))

## [1.6.0](https://github.com/diplodoc-platform/vsc/compare/v1.5.0...v1.6.0) (2026-09-15)


### Features

* schemas updated ([#244](https://github.com/diplodoc-platform/vsc/issues/244)) ([ecaf8e2](https://github.com/diplodoc-platform/vsc/commit/ecaf8e2ce43544207eed6bfde28cd298996bf280))

## [1.5.0](https://github.com/diplodoc-platform/vsc/compare/v1.4.2...v1.5.0) (2026-09-08)


### Features

* **telemetry:** collect extension events ([#241](https://github.com/diplodoc-platform/vsc/issues/241)) ([22eb69c](https://github.com/diplodoc-platform/vsc/commit/22eb69cfa2a31ea565d2d8230d7cc7ffb66d1670))

## [1.4.2](https://github.com/diplodoc-platform/vsc/compare/v1.4.1...v1.4.2) (2026-08-27)


### Bug Fixes

* **deps:** Update @diplodoc/transform@4.77.15 ([ee44d5f](https://github.com/diplodoc-platform/vsc/commit/ee44d5f45bbc225e2feaa2f000b5d18cbc89f87e))

## [1.4.1](https://github.com/diplodoc-platform/vsc/compare/v1.4.0...v1.4.1) (2026-08-25)


### Bug Fixes

* avoid false markdown diagnostics ([#234](https://github.com/diplodoc-platform/vsc/issues/234)) ([33a3afc](https://github.com/diplodoc-platform/vsc/commit/33a3afc38fa557b9c0ec62902910c20511cc1a4b))
* **deps:** Update @diplodoc/yfmlint@1.9.2 ([#231](https://github.com/diplodoc-platform/vsc/issues/231)) ([1117d7e](https://github.com/diplodoc-platform/vsc/commit/1117d7ede7252a3a1a3f693a2f95a2b00205af9d))

## [1.4.0](https://github.com/diplodoc-platform/vsc/compare/v1.3.8...v1.4.0) (2026-08-21)


### Features

* added yfm comments ([#227](https://github.com/diplodoc-platform/vsc/issues/227)) ([bc2455e](https://github.com/diplodoc-platform/vsc/commit/bc2455e0b4719b104595336169de41ffd00a11a2))


### Bug Fixes

* **yfmlint:** utf16 in headers [#6545](https://github.com/diplodoc-platform/vsc/issues/6545) ([#224](https://github.com/diplodoc-platform/vsc/issues/224)) ([bb8ec23](https://github.com/diplodoc-platform/vsc/commit/bb8ec2318d8959dea9db7cd16ebf7f9f50b9bb4d))

## [1.3.8](https://github.com/diplodoc-platform/vsc/compare/v1.3.7...v1.3.8) (2026-08-20)


### Bug Fixes

* **deps:** Update @diplodoc/mermaid-extension@2.2.3 ([fa07adb](https://github.com/diplodoc-platform/vsc/commit/fa07adb2ce1d665f6b5817c6b4cd8bf807b8d5e7))

## [1.3.7](https://github.com/diplodoc-platform/vsc/compare/v1.3.6...v1.3.7) (2026-08-13)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.4.4 ([#220](https://github.com/diplodoc-platform/vsc/issues/220)) ([bd7da3c](https://github.com/diplodoc-platform/vsc/commit/bd7da3cdb0da4d84d2a214fd522c77335671ef6f))

## [1.3.6](https://github.com/diplodoc-platform/vsc/compare/v1.3.5...v1.3.6) (2026-08-11)


### Bug Fixes

* updated lock ([#217](https://github.com/diplodoc-platform/vsc/issues/217)) ([a9fd328](https://github.com/diplodoc-platform/vsc/commit/a9fd328aa7e197ad4977331c7c802b62842eac5b))

## [1.3.5](https://github.com/diplodoc-platform/vsc/compare/v1.3.4...v1.3.5) (2026-08-10)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.4.3 ([#216](https://github.com/diplodoc-platform/vsc/issues/216)) ([2e28987](https://github.com/diplodoc-platform/vsc/commit/2e28987332cf7218915ec8c3b51d036b0c8c36ad))
* Upgrade typescript to 6.0.3 DOCSTOOLS-6359 ([4e5658b](https://github.com/diplodoc-platform/vsc/commit/4e5658bd57b06f631ba06dba9f2d1e93ef2d89a6))

## [1.3.4](https://github.com/diplodoc-platform/vsc/compare/v1.3.3...v1.3.4) (2026-08-04)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.2.1 ([#207](https://github.com/diplodoc-platform/vsc/issues/207)) ([42ed68a](https://github.com/diplodoc-platform/vsc/commit/42ed68ad91646ba6ffa42001d7ba9b16301c89ef))

## [1.3.3](https://github.com/diplodoc-platform/vsc/compare/v1.3.2...v1.3.3) (2026-08-03)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.2.0 ([#203](https://github.com/diplodoc-platform/vsc/issues/203)) ([a4d090e](https://github.com/diplodoc-platform/vsc/commit/a4d090e672d0b3e55658b38521f7a8988040d84a))

## [1.3.2](https://github.com/diplodoc-platform/vsc/compare/v1.3.1...v1.3.2) (2026-07-31)


### Bug Fixes

* fixed image sizes ([#201](https://github.com/diplodoc-platform/vsc/issues/201)) ([fd6906f](https://github.com/diplodoc-platform/vsc/commit/fd6906fd50a11c2cb14d854aa109b60ae8a2a5e0))

## [1.3.1](https://github.com/diplodoc-platform/vsc/compare/v1.3.0...v1.3.1) (2026-07-28)


### Bug Fixes

* update lock ([#197](https://github.com/diplodoc-platform/vsc/issues/197)) ([d80596c](https://github.com/diplodoc-platform/vsc/commit/d80596c5cbf48398d7e2359b73729e969b06ce6b))

## [1.3.0](https://github.com/diplodoc-platform/vsc/compare/v1.2.3...v1.3.0) (2026-07-28)


### Features

* added video plugin + image plugin ([#191](https://github.com/diplodoc-platform/vsc/issues/191)) ([1b35358](https://github.com/diplodoc-platform/vsc/commit/1b35358aeebbcac6777abf0ab2360da594e6003b))


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.1.4 ([#194](https://github.com/diplodoc-platform/vsc/issues/194)) ([036b22a](https://github.com/diplodoc-platform/vsc/commit/036b22adad69562e0127a4f996e833dd48e50d49))

## [1.2.3](https://github.com/diplodoc-platform/vsc/compare/v1.2.2...v1.2.3) (2026-07-26)


### Bug Fixes

* **deps:** Update @diplodoc/html-extension@2.9.12, @diplodoc/transform@4.77.5 ([#192](https://github.com/diplodoc-platform/vsc/issues/192)) ([3da97d9](https://github.com/diplodoc-platform/vsc/commit/3da97d90b248d28f399ba37184f126473cb1a5ff))
* **deps:** Update deps ([#188](https://github.com/diplodoc-platform/vsc/issues/188)) ([b8c0e4d](https://github.com/diplodoc-platform/vsc/commit/b8c0e4de75a07ae812fcc86056d6f4b69b7007bc))

## [1.2.2](https://github.com/diplodoc-platform/vsc/compare/v1.2.1...v1.2.2) (2026-07-22)


### Bug Fixes

* fixed leading pages ([#184](https://github.com/diplodoc-platform/vsc/issues/184)) ([6777ee8](https://github.com/diplodoc-platform/vsc/commit/6777ee857b53c2cd3f3a3123888ac2dae479fb4f))

## [1.2.1](https://github.com/diplodoc-platform/vsc/compare/v1.2.0...v1.2.1) (2026-07-21)


### Bug Fixes

* fixed anchors detection ([#179](https://github.com/diplodoc-platform/vsc/issues/179)) ([7807d18](https://github.com/diplodoc-platform/vsc/commit/7807d18961086764261f59e0f6d2ca3dcc7837fa))

## [1.2.0](https://github.com/diplodoc-platform/vsc/compare/v1.1.6...v1.2.0) (2026-07-21)


### Features

* update react ([#175](https://github.com/diplodoc-platform/vsc/issues/175)) ([92bb039](https://github.com/diplodoc-platform/vsc/commit/92bb0394748c7e0120b8073d719b18d7db27b8d2))

## [1.1.6](https://github.com/diplodoc-platform/vsc/compare/v1.1.5...v1.1.6) (2026-07-20)


### Bug Fixes

* added s3 release ([#176](https://github.com/diplodoc-platform/vsc/issues/176)) ([8c3c585](https://github.com/diplodoc-platform/vsc/commit/8c3c58551c3bce8d922804db4529f3d7981386d0))

## [1.1.5](https://github.com/diplodoc-platform/vsc/compare/v1.1.4...v1.1.5) (2026-07-17)


### Bug Fixes

* fixed phantom git deletions ([#173](https://github.com/diplodoc-platform/vsc/issues/173)) ([786ec30](https://github.com/diplodoc-platform/vsc/commit/786ec307b2eecce46698578abce81dc2b028c862))

## [1.1.4](https://github.com/diplodoc-platform/vsc/compare/v1.1.3...v1.1.4) (2026-07-15)


### Bug Fixes

* fixed git operations ([#170](https://github.com/diplodoc-platform/vsc/issues/170)) ([61edef3](https://github.com/diplodoc-platform/vsc/commit/61edef3e4cc80dde9994c49d43f3f725d3bd64f8))

## [1.1.3](https://github.com/diplodoc-platform/vsc/compare/v1.1.2...v1.1.3) (2026-07-14)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.1.1 ([#169](https://github.com/diplodoc-platform/vsc/issues/169)) ([bbfd571](https://github.com/diplodoc-platform/vsc/commit/bbfd571ea7a2ce04c0c2df5a3f8a1332b94bc482))
* **deps:** Update @diplodoc/mermaid-extension@2.2.0 ([#165](https://github.com/diplodoc-platform/vsc/issues/165)) ([3345e73](https://github.com/diplodoc-platform/vsc/commit/3345e73a7ce5f40f3b03006a8d20cc70151ce621))

## [1.1.2](https://github.com/diplodoc-platform/vsc/compare/v1.1.1...v1.1.2) (2026-07-13)


### Bug Fixes

* fixed anchors detect ([#162](https://github.com/diplodoc-platform/vsc/issues/162)) ([997bdb8](https://github.com/diplodoc-platform/vsc/commit/997bdb83c576a7b58fff90976c72cdbe005730d5))

## [1.1.1](https://github.com/diplodoc-platform/vsc/compare/v1.1.0...v1.1.1) (2026-07-13)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.1.0 ([#159](https://github.com/diplodoc-platform/vsc/issues/159)) ([593b8ce](https://github.com/diplodoc-platform/vsc/commit/593b8ce19e2767fa64f246e1e2a0f643f0f416b8))

## [1.1.0](https://github.com/diplodoc-platform/vsc/compare/v1.0.1...v1.1.0) (2026-07-09)


### Features

* added colors validation ([#156](https://github.com/diplodoc-platform/vsc/issues/156)) ([5a86d22](https://github.com/diplodoc-platform/vsc/commit/5a86d22ad0400263b83c88c76c881766c26997fd))

## [1.0.1](https://github.com/diplodoc-platform/vsc/compare/v1.0.0...v1.0.1) (2026-07-06)


### Bug Fixes

* added the anchor validation ([#154](https://github.com/diplodoc-platform/vsc/issues/154)) ([73a277c](https://github.com/diplodoc-platform/vsc/commit/73a277c6801a470507c5477175b0b33c4ac73925))

## [1.0.0](https://github.com/diplodoc-platform/vsc/compare/v0.15.1...v1.0.0) (2026-07-01)


### ⚠ BREAKING CHANGES

* major release

### Features

* major release ([c3e3e84](https://github.com/diplodoc-platform/vsc/commit/c3e3e84b5c1aaf86a3f7b55f9ab740b1c8e4e929))

## [0.15.1](https://github.com/diplodoc-platform/vsc/compare/v0.15.0...v0.15.1) (2026-06-30)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.0.6 ([a881041](https://github.com/diplodoc-platform/vsc/commit/a881041694ce98eab06e97a48f4b8ce57cea7992))
* **deps:** Update @diplodoc/ajv@0.0.6 ([c6d7cf7](https://github.com/diplodoc-platform/vsc/commit/c6d7cf74f0344c158a4bd7d13dac234fb3a8d8d7))

## [0.15.0](https://github.com/diplodoc-platform/vsc/compare/v0.14.0...v0.15.0) (2026-06-29)


### Features

* added support for documentation with ya.make ([8f1a657](https://github.com/diplodoc-platform/vsc/commit/8f1a6579f3eee655c7599354a569fe2c0a58ffa9))
* added support for documentation with ya.make ([c64f012](https://github.com/diplodoc-platform/vsc/commit/c64f012f1482c6fe0413ef80b5ae1ebba969ee62))


### Bug Fixes

* added infra ([f8baeec](https://github.com/diplodoc-platform/vsc/commit/f8baeec58381c065e724fc619c5020a86d3623ac))
* fixed sonar ([f0264be](https://github.com/diplodoc-platform/vsc/commit/f0264be1be001f80912ac5c36f5d32b68fce1f73))

## [0.14.0](https://github.com/diplodoc-platform/vsc/compare/v0.13.0...v0.14.0) (2026-06-23)


### Features

* added orphan intention actions ([b7ed9e9](https://github.com/diplodoc-platform/vsc/commit/b7ed9e90094fd701cfd2f248f63ff251b4eb2a6c))
* added orphan intention actions ([6d6619c](https://github.com/diplodoc-platform/vsc/commit/6d6619c55a87c0c7fd4cd544eb88b7ffc2558a63))

## [0.13.0](https://github.com/diplodoc-platform/vsc/compare/v0.12.3...v0.13.0) (2026-06-23)


### Features

* added support for liquid syntax ([1812872](https://github.com/diplodoc-platform/vsc/commit/1812872b39bf85e7b5901997bfc0e7b306ed9427))
* added support for liquid syntax ([03ec4f5](https://github.com/diplodoc-platform/vsc/commit/03ec4f56fbbdef2f095a646c43212f0dc38dfa09))


### Bug Fixes

* fixed cache in validation ([22c15ea](https://github.com/diplodoc-platform/vsc/commit/22c15eae4ecd217d18a910a83e40c13dc1875c05))
* fixed cache in validation ([19b2765](https://github.com/diplodoc-platform/vsc/commit/19b2765d737df2dce171099e7457b6198d1a9724))
* fixed linter ([ed6fce5](https://github.com/diplodoc-platform/vsc/commit/ed6fce52a887b379c66ff7812dfcb641fd37c56a))

## [0.12.3](https://github.com/diplodoc-platform/vsc/compare/v0.12.2...v0.12.3) (2026-06-19)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.0.5 ([4832e3b](https://github.com/diplodoc-platform/vsc/commit/4832e3b610c2101c64a3ce872c81df560ae889c7))
* **deps:** Update @diplodoc/ajv@0.0.5 ([6163fea](https://github.com/diplodoc-platform/vsc/commit/6163fea047eb31e5d235d5eab588cc8628361b0f))

## [0.12.2](https://github.com/diplodoc-platform/vsc/compare/v0.12.1...v0.12.2) (2026-06-19)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.0.4 ([6b016b6](https://github.com/diplodoc-platform/vsc/commit/6b016b69e09942a935c6ea14a9673fd6aef7b0f5))
* **deps:** Update @diplodoc/ajv@0.0.4 ([6633789](https://github.com/diplodoc-platform/vsc/commit/663378916886a6c96e6a6dd157aacd60a4fe9546))

## [0.12.1](https://github.com/diplodoc-platform/vsc/compare/v0.12.0...v0.12.1) (2026-06-19)


### Bug Fixes

* **deps:** Update @diplodoc/ajv@0.0.3 ([bb68d6f](https://github.com/diplodoc-platform/vsc/commit/bb68d6fefb82ed15a872e06a47c6bcbeb6d1299b))
* **deps:** Update @diplodoc/ajv@0.0.3 ([8374e6c](https://github.com/diplodoc-platform/vsc/commit/8374e6c02bd6f7f0a754d55da9f6ae57b24dc1e7))

## [0.12.0](https://github.com/diplodoc-platform/vsc/compare/v0.11.1...v0.12.0) (2026-06-19)


### Features

* move schemas to @diplodoc/ajv ([be875ee](https://github.com/diplodoc-platform/vsc/commit/be875ee9c8368675e44f24ea748db944ee18d71f))
* move schemas to @diplodoc/ajv ([91e43d5](https://github.com/diplodoc-platform/vsc/commit/91e43d59a5ebae01514f17c1abddb1542a9bc270))


### Bug Fixes

* fixed linter ([38bbe55](https://github.com/diplodoc-platform/vsc/commit/38bbe558b7ab29490ebd3979ae70dd6d25639226))

## [0.11.1](https://github.com/diplodoc-platform/vsc/compare/v0.11.0...v0.11.1) (2026-06-16)


### Bug Fixes

* fixed presets ([65ff89d](https://github.com/diplodoc-platform/vsc/commit/65ff89da8942af35eea81d7ea9cc4b998f0eceff))
* fixed presets ([1c3edc1](https://github.com/diplodoc-platform/vsc/commit/1c3edc1738ef01c3f42056cee77331342ed8e15c))

## [0.11.0](https://github.com/diplodoc-platform/vsc/compare/v0.10.0...v0.11.0) (2026-06-15)


### Features

* added telemetry ([ff6c80d](https://github.com/diplodoc-platform/vsc/commit/ff6c80df24b26600791f778b5957162f2545b98b))
* added telemetry ([b397ec0](https://github.com/diplodoc-platform/vsc/commit/b397ec08c8f5843df193f9955c8da4e8e3953b8d))

## [0.10.0](https://github.com/diplodoc-platform/vsc/compare/v0.9.0...v0.10.0) (2026-06-10)


### Features

* added html and pc entensions ([9a079b0](https://github.com/diplodoc-platform/vsc/commit/9a079b0e45085f0110962d6188bf1e8e743fbec9))
* added html and pc entensions ([e9f1d60](https://github.com/diplodoc-platform/vsc/commit/e9f1d6059099eac59b51e955bb42160e15d43bb7))
* added init ([45b41ec](https://github.com/diplodoc-platform/vsc/commit/45b41ec119974791de4138b66e1f6813e8e99ee8))
* added init ([77dd351](https://github.com/diplodoc-platform/vsc/commit/77dd351bbf4c83a3d29ccc963b9489a189547487))
* added links module ([79af26c](https://github.com/diplodoc-platform/vsc/commit/79af26c8bf287ed97ecd8f0cdcb12068f7bc301e))
* added links module ([08212d9](https://github.com/diplodoc-platform/vsc/commit/08212d95971bc2fae377b9ee0b557832e7a0a50b))
* added lru cache ([60e8def](https://github.com/diplodoc-platform/vsc/commit/60e8defd77d8278644c6cbafd0bb5000e07a38ac))
* added lru cache ([faa3bbb](https://github.com/diplodoc-platform/vsc/commit/faa3bbb910ca4f42c2c31960ed19eac8ecffcdc9))
* added new logic of toc processing ([e2a5204](https://github.com/diplodoc-platform/vsc/commit/e2a52040087f25d41bc20f93ea2724241089155e))
* added new logic of toc processing ([5fa8f7e](https://github.com/diplodoc-platform/vsc/commit/5fa8f7e74ce31c966916632172ddb8b96e252122))
* added orphan module ([de09ac0](https://github.com/diplodoc-platform/vsc/commit/de09ac072d7f0caecb1bdb50abb5d426c24f1539))
* added orphan module ([ad0a471](https://github.com/diplodoc-platform/vsc/commit/ad0a4718bdb7ed03b9f795c9023f8c2c6e5ca1c3))
* added PC yaml editor ([bcbe988](https://github.com/diplodoc-platform/vsc/commit/bcbe988339d2340118a4403b56a31f9eb54ea195))
* added PC yaml editor ([6466fad](https://github.com/diplodoc-platform/vsc/commit/6466fad9f97d60381e9d7b2f67a8ec64f70642f9))
* added presets module ([6c5c5d6](https://github.com/diplodoc-platform/vsc/commit/6c5c5d661a76def0e989b59ffb62ba10b0826dc6))
* added presets module ([f2e1d2a](https://github.com/diplodoc-platform/vsc/commit/f2e1d2aa5751a20bb08ed72a4714aa2f5b399691))
* added validation ([1c923c6](https://github.com/diplodoc-platform/vsc/commit/1c923c6491d74eaf99c8f4a2abad5c327f748c48))
* added validation ([15f7f3f](https://github.com/diplodoc-platform/vsc/commit/15f7f3fcac929271833b4c3bb01f7d0b87e4ead3))
* added workflows and tests ([f3532e0](https://github.com/diplodoc-platform/vsc/commit/f3532e068f781e3bfa76c04462f8e909ddcecaf4))
* added workflows and tests ([9f82c4e](https://github.com/diplodoc-platform/vsc/commit/9f82c4e4ed50cb4760cd3d027f2b05a16044728a))
* sidebar updated ([c32d267](https://github.com/diplodoc-platform/vsc/commit/c32d267a550485f764aaaeb9d349b99e06c02bc3))
* sidebar updated ([e98cb5d](https://github.com/diplodoc-platform/vsc/commit/e98cb5de75be1a306c4b8e20f78da12e9c1e6b5a))
* updated shortcuts and added frontmatter and includes extension ([c83f5ef](https://github.com/diplodoc-platform/vsc/commit/c83f5ef0d2e732dbc9789160806cc37c01623c16))
* updated shortcuts and added frontmatter and includes extension for editor ([1a8bc67](https://github.com/diplodoc-platform/vsc/commit/1a8bc67baba46330791c5cc5ee9dd79c11a3d95b))


### Bug Fixes

* added merge schemas script ([c2f3805](https://github.com/diplodoc-platform/vsc/commit/c2f3805eb81255138ea24063d4f36a5242b3704b))
* added merge schemas script ([74a8e63](https://github.com/diplodoc-platform/vsc/commit/74a8e63a54b02e1f79824baad190524ef51e2812))
* added shortcuts ([1e612cc](https://github.com/diplodoc-platform/vsc/commit/1e612cc6cc15f0ecb652b1e8700b72c94f6ad3d6))
* added shortcuts ([52f9f8b](https://github.com/diplodoc-platform/vsc/commit/52f9f8b4b87b667e10fa920263c0452935c85be3))
* added toc-editor, main sidebar and base validation ([be97611](https://github.com/diplodoc-platform/vsc/commit/be976112c83a1c8bbd9f8c072d31e2ef9478f1df))
* added toc-editor, main sidebar and base validation ([8f7680e](https://github.com/diplodoc-platform/vsc/commit/8f7680e733edd581430f08122cd8ef625bbc2489))
* added useEditor ([59c09e5](https://github.com/diplodoc-platform/vsc/commit/59c09e55528ac01e6f7aa2800490bdef3dd9609d))
* added useEditor ([0b42d76](https://github.com/diplodoc-platform/vsc/commit/0b42d761c19bc049a0aec318260c2e004c351cd5))
* color highlighting in files has been added ([721e212](https://github.com/diplodoc-platform/vsc/commit/721e2129649067679e8e94602cb6dd51e910708b))
* color highlighting in files has been added ([c6f584e](https://github.com/diplodoc-platform/vsc/commit/c6f584ef9553be12ef3df16c8a0a4c7b890873d8))
* configure editor mode ([cce59d4](https://github.com/diplodoc-platform/vsc/commit/cce59d4b3f720342d5a5b5b1425ff73241fea230))
* configure editor mode ([4cc84aa](https://github.com/diplodoc-platform/vsc/commit/4cc84aa362fe19bced45301831c8d443a039cd9e))
* **deps:** Update @diplodoc/yfmlint@1.7.0 ([50dba0d](https://github.com/diplodoc-platform/vsc/commit/50dba0d42c14897b3d9f62d6c450304c20ba0a55))
* **deps:** Update @diplodoc/yfmlint@1.7.0 ([1682b9e](https://github.com/diplodoc-platform/vsc/commit/1682b9e551351f75debeb705a961586f208dd28d))
* f ([0007205](https://github.com/diplodoc-platform/vsc/commit/0007205e5c3fd6eeb95cce5a8ffe4a9768ea2eae))
* fixed ([b336627](https://github.com/diplodoc-platform/vsc/commit/b336627e420958ceef5be1493724bb7c6b61f825))
* fixed ([24839cf](https://github.com/diplodoc-platform/vsc/commit/24839cf55d0006400a7644cfb534cb1207434a99))
* fixed ([07e641a](https://github.com/diplodoc-platform/vsc/commit/07e641aecc497ea032a60bbc9531baf20bf1667b))
* fixed ([a25b95c](https://github.com/diplodoc-platform/vsc/commit/a25b95c728a2f40f1526cf653211ca25eb787afc))
* fixed bugs ([93f8142](https://github.com/diplodoc-platform/vsc/commit/93f814279f4ed71aef7c9d2a295b1bd2491a1785))
* fixed bugs ([c563e0e](https://github.com/diplodoc-platform/vsc/commit/c563e0ef94e5f004740e8ab4242c8ef40a351b3e))
* fixed bugs and optimization ([afebd5f](https://github.com/diplodoc-platform/vsc/commit/afebd5f09c9be98b95e8fdbb23d4fb2e42ccb060))
* fixed bugs and optimization ([aa71a21](https://github.com/diplodoc-platform/vsc/commit/aa71a218a5375811ad04a18a317db1ce2f51253a))
* fixed bullett list ([c1b4d02](https://github.com/diplodoc-platform/vsc/commit/c1b4d02234235b7f66db5cb1c5fbff3c1c7dc073))
* fixed bullett list ([fd6e37e](https://github.com/diplodoc-platform/vsc/commit/fd6e37ecba5c827df465c73adc7f2f676eed516a))
* fixed directive bug ([a9ffe49](https://github.com/diplodoc-platform/vsc/commit/a9ffe49764267f3530386365d7ca84091f83ac76))
* fixed directive bug ([42f92ca](https://github.com/diplodoc-platform/vsc/commit/42f92ca711eaabc65382b97b2e2e77b2503aa9d4))
* fixed excluded dirs ([7598384](https://github.com/diplodoc-platform/vsc/commit/75983842338eff54a9423ececc2c06a9dd9e3b17))
* fixed frontmatter extension ([e3ef83d](https://github.com/diplodoc-platform/vsc/commit/e3ef83d03cd04f323c8cebd2491227403702b0c4))
* fixed frontmatter extension ([f34c945](https://github.com/diplodoc-platform/vsc/commit/f34c94560389d74b6c3896336b502b16a0e3ba58))
* fixed git ([5d37df3](https://github.com/diplodoc-platform/vsc/commit/5d37df35ee5d12474d4ee5632bf4d98b021dd863))
* fixed includes in schema ([faa6ed6](https://github.com/diplodoc-platform/vsc/commit/faa6ed616177221871258af919b0bbcc184b2327))
* fixed includes in schema ([8cfb95a](https://github.com/diplodoc-platform/vsc/commit/8cfb95a638b468a46d1838571b2c5611d6ddc7f1))
* fixed links ([0968231](https://github.com/diplodoc-platform/vsc/commit/0968231622611bb21f96a6feef60869a3e092fa5))
* fixed links module ([995e106](https://github.com/diplodoc-platform/vsc/commit/995e106ad0f4262c89b9d96256b985670e2aa5b2))
* fixed links module ([bf1268e](https://github.com/diplodoc-platform/vsc/commit/bf1268e7b00214a078e911c3927997f522dc2985))
* fixed linter ([bf5f993](https://github.com/diplodoc-platform/vsc/commit/bf5f99342f4bcb18e66832ae7bbd2adc058ee4a3))
* fixed linter ([47987c2](https://github.com/diplodoc-platform/vsc/commit/47987c2fc3fcf7d5a3dbb607ebc3f59b02990c75))
* fixed linter and sonar ([0b2ef9a](https://github.com/diplodoc-platform/vsc/commit/0b2ef9a61cc4c9352bdc11564ea742701ea7e299))
* fixed md rules ([b63b38c](https://github.com/diplodoc-platform/vsc/commit/b63b38cc918aab36e284ce785bad1eda78de7c68))
* fixed MD032 in terms ([8d4481b](https://github.com/diplodoc-platform/vsc/commit/8d4481b2f575282de1928646225baab08574fa24))
* fixed MD032 in terms ([748ae56](https://github.com/diplodoc-platform/vsc/commit/748ae56dbf354d1a96ff969fd7a78b436e8854d9))
* fixed MD041 in includes ([3220403](https://github.com/diplodoc-platform/vsc/commit/3220403f72bc7b3b2af4ec8652821f08ffb4eec2))
* fixed MD041 in includes ([a89063e](https://github.com/diplodoc-platform/vsc/commit/a89063e28bf26c97fec331e408866c674d27e31a))
* fixed name ([8bb7957](https://github.com/diplodoc-platform/vsc/commit/8bb79570a81fb2c880fdb8fa7ad550ed9190f37f))
* fixed name ([c024a58](https://github.com/diplodoc-platform/vsc/commit/c024a58aa78ebb46683c8e803a5eca98c8e355c5))
* fixed not-link fields ([fbd8520](https://github.com/diplodoc-platform/vsc/commit/fbd8520bb99e26d457b47677302403c661993735))
* fixed not-link fields ([a667696](https://github.com/diplodoc-platform/vsc/commit/a66769688f6d435661ed7bdf9dc2d0e15fd2ef5c))
* fixed notes ([15948d6](https://github.com/diplodoc-platform/vsc/commit/15948d6092b8e54164ed6ee222abccae3452a143))
* fixed pc ([25664de](https://github.com/diplodoc-platform/vsc/commit/25664de902bad7c4ef44cf68f7b5a6de189324b1))
* fixed pc ([a8d75d5](https://github.com/diplodoc-platform/vsc/commit/a8d75d5a39c84b4d0f1d445010c3bad838f71488))
* fixed pc links ([89a7baf](https://github.com/diplodoc-platform/vsc/commit/89a7baf21a6d28dbfd8aed52d57ec55ce7c5250d))
* fixed pc-links ([06e35c7](https://github.com/diplodoc-platform/vsc/commit/06e35c7c2a5c20f58db9e5be86853db40bd6ab39))
* fixed presets ([93946fa](https://github.com/diplodoc-platform/vsc/commit/93946fafd9466b8072e7b1968350df7f88cf84bd))
* fixed presets ([265f5e5](https://github.com/diplodoc-platform/vsc/commit/265f5e5733915e81128038a10b5477b72b39a212))
* fixed presets ([fb5a6b3](https://github.com/diplodoc-platform/vsc/commit/fb5a6b3fac63ad5c78a11bcb3db91581fa5b8420))
* fixed presets ([86ffe7a](https://github.com/diplodoc-platform/vsc/commit/86ffe7af3a38f67099f562d34f35b1a5b5d72a49))
* fixed rebase bugs ([736be2a](https://github.com/diplodoc-platform/vsc/commit/736be2acc675fdbd98d63c8e70c9a7d37f255af7))
* fixed rebase problems ([ff6ac43](https://github.com/diplodoc-platform/vsc/commit/ff6ac43935ff44fd6e2ea9c6c503a12013877c20))
* fixed refresh ([7c3f5b3](https://github.com/diplodoc-platform/vsc/commit/7c3f5b3fc7284dc09017d2f32dc4d7c6e96936f9))
* fixed refresh ([7e631a1](https://github.com/diplodoc-platform/vsc/commit/7e631a1c50e605348196df98acb8df0f15d7d035))
* fixed renaming and deleting links ([a45443d](https://github.com/diplodoc-platform/vsc/commit/a45443d06fdaf193d379bf73c7fd3c0f4bedfa58))
* fixed sonar ([e1e6425](https://github.com/diplodoc-platform/vsc/commit/e1e6425e1153c475c762600586908cfb0a3c34e7))
* fixed sonar ([24f0a44](https://github.com/diplodoc-platform/vsc/commit/24f0a448c03a705e5ddf5dd1f2119cc799d7d388))
* fixed sonar ([8b543b2](https://github.com/diplodoc-platform/vsc/commit/8b543b20ffbac865d009e5a37a23b1178714abb6))
* fixed tests ([7a86f5e](https://github.com/diplodoc-platform/vsc/commit/7a86f5edc1f21f6d3ee0d5e94498fb377330c8bf))
* fixed tests ([80c1548](https://github.com/diplodoc-platform/vsc/commit/80c15485b90174fa76a309b9f25bef25fa3aa10a))
* fixed tests ([fa287c1](https://github.com/diplodoc-platform/vsc/commit/fa287c1edb8a60a3ba32a26a96ad9bdf9f22abf2))
* fixed tests ([109178e](https://github.com/diplodoc-platform/vsc/commit/109178ef00b44673af5a4ff1745a3e0e2f5af67c))
* fixed update-schemas ([a737ead](https://github.com/diplodoc-platform/vsc/commit/a737ead53c86aa7b83dd0d31117e5c3fbc016a0b))
* fixed validation ([1348f44](https://github.com/diplodoc-platform/vsc/commit/1348f44692991b788e4d6dac7fcb1e80e207b83c))
* fixed validation ([b8e66d1](https://github.com/diplodoc-platform/vsc/commit/b8e66d1d0f6d9fb1f57bc2545391f53dd1b0ed14))
* fixed validation ([2920d14](https://github.com/diplodoc-platform/vsc/commit/2920d143b45fd6e999abacc8f8987df66fb31266))
* fixed validation ([b3786df](https://github.com/diplodoc-platform/vsc/commit/b3786df22bea8bae278afa01a1a6e629f635bda6))
* fixed vsix ([65ae772](https://github.com/diplodoc-platform/vsc/commit/65ae772e788cba906d84daeb3f2f4d873977a33f))
* fixed vsix ([a72a7e0](https://github.com/diplodoc-platform/vsc/commit/a72a7e009243086d212fbd3547c70a85a95bedbb))
* fixed vsix ([f112e53](https://github.com/diplodoc-platform/vsc/commit/f112e5355476f4e32fe5928ca09e38a01557cdbd))
* fixed vsix ([e0c62a8](https://github.com/diplodoc-platform/vsc/commit/e0c62a88fc8cc68e327928c7ba38a49bcf12e881))
* fixed vsix ([abe2561](https://github.com/diplodoc-platform/vsc/commit/abe25616929957f4baa919465cd8faf92422137e))
* fixed vsix update ([808b594](https://github.com/diplodoc-platform/vsc/commit/808b594f51240bb67f08272182704431d66ce385))
* fixed vsix update ([4e12093](https://github.com/diplodoc-platform/vsc/commit/4e12093d594eefc234140772f7204afc3d89a61d))
* fixed vsix update ([ee21457](https://github.com/diplodoc-platform/vsc/commit/ee2145784cc824f64cf1562fd733637d5d5df831))
* fixed vsix update ([e95ddb7](https://github.com/diplodoc-platform/vsc/commit/e95ddb760cd363c5fd974b8288cb5b4c618201c2))
* fixed vsix update ([18281c8](https://github.com/diplodoc-platform/vsc/commit/18281c853448419ad913bd5e15fc784a75efa209))
* fixed vsix update ([9ce9c72](https://github.com/diplodoc-platform/vsc/commit/9ce9c721dee5f7cd0cee6b86b5d11e9c75ac0a7e))
* fixed vsix update ([9a78b8d](https://github.com/diplodoc-platform/vsc/commit/9a78b8db06b13aa16266fe4f8b464ddad73008ae))
* fixed vsix update ([c839eb8](https://github.com/diplodoc-platform/vsc/commit/c839eb86a4d70ef256c128573d8d9cbdf783b24b))
* fixed vsix update ([5393b42](https://github.com/diplodoc-platform/vsc/commit/5393b4260a3b6f5b13ed912f94ae216814ceba51))
* fixed vsix update ([1be0a93](https://github.com/diplodoc-platform/vsc/commit/1be0a9320d24b5c50a7e2c8182a77533be422ade))
* fixed vsix update ([0082c8d](https://github.com/diplodoc-platform/vsc/commit/0082c8daf155ec0bc5f4e119f2dc56075ec0ce75))
* fixed vsix update ([cd839f0](https://github.com/diplodoc-platform/vsc/commit/cd839f002b1971c4a91a37a9c7b03044c7e8d786))
* fixed windows tests ([c8a7655](https://github.com/diplodoc-platform/vsc/commit/c8a76552730e41613e5444088f78713e551121d2))
* fixed workflows ([99868ff](https://github.com/diplodoc-platform/vsc/commit/99868ff1f5121317f591cdd7121c05fb780d8cd7))
* fxed sonar ([ec08fd3](https://github.com/diplodoc-platform/vsc/commit/ec08fd3dde4ec940e68c91a193fe2c61199d9862))
* getting settings from .yfmlint during validation ([d9bbab9](https://github.com/diplodoc-platform/vsc/commit/d9bbab9d390d5ff2e73990eabc5c6b16c29bcc7d))
* getting settings from .yfmlint during validation ([a8ec30f](https://github.com/diplodoc-platform/vsc/commit/a8ec30f027c8c8c1810b6d17695ddc7b3ed1b383))
* init ([7c43e26](https://github.com/diplodoc-platform/vsc/commit/7c43e26c758a038c509b5fd7c60b40e685da95b1))
* init ([b8d735a](https://github.com/diplodoc-platform/vsc/commit/b8d735a294bde77eecde2e51b82af4841604daf2))
* linter fixed ([c2f421a](https://github.com/diplodoc-platform/vsc/commit/c2f421aa6c51f776877bcf794560855c3ee8e06c))
* minified bundle ([8256d25](https://github.com/diplodoc-platform/vsc/commit/8256d25ebf0b7bafb74e5a182719a479b6f60e00))
* minified bundle ([50b95ca](https://github.com/diplodoc-platform/vsc/commit/50b95cacf9428e8076e96531aace09e94badc275))
* removed @diplodoc/page-constructor-extension ([edea3b2](https://github.com/diplodoc-platform/vsc/commit/edea3b227028c1de7c6e7d06bedd6b19997d7d3c))
* removed unnecessary plugins from Markdown Editor ([dd3c58b](https://github.com/diplodoc-platform/vsc/commit/dd3c58b9dfdbd3423df7fde41df745948651969b))
* removed unnecessary plugins from Markdown Editor ([504d7c2](https://github.com/diplodoc-platform/vsc/commit/504d7c28cec249357d6dd33a038c271f8352dd80))
* some fixes ([d4ea305](https://github.com/diplodoc-platform/vsc/commit/d4ea30593d33090c284d2aeebd7817fb1bf3ec83))
* some fixes ([a4c000f](https://github.com/diplodoc-platform/vsc/commit/a4c000f8159cc83d4a736dcf1ba695f2e61c3c90))
* updated editors ([26e2830](https://github.com/diplodoc-platform/vsc/commit/26e28300a9e3b1a521a9a79989f8b58694eff9ad))
* updated schema ([2892a53](https://github.com/diplodoc-platform/vsc/commit/2892a53f1e0cf7ce91d53e050b4c12d6b864a6b7))
* updated schemas ([24699a5](https://github.com/diplodoc-platform/vsc/commit/24699a5c960e30a93ad92c718346f77587834793))
* updated schemas ([eb54390](https://github.com/diplodoc-platform/vsc/commit/eb54390f01d609905d269bab46a987b146d8b3e4))
* updated workflows ([aa240fa](https://github.com/diplodoc-platform/vsc/commit/aa240faef23586406ab9ad432fa4815e03d22052))
* updated workflows ([3c06baa](https://github.com/diplodoc-platform/vsc/commit/3c06baacd1110a0122da675909291c6544d6cda8))

## [0.9.0](https://github.com/diplodoc-platform/vsc/compare/v0.8.3...v0.9.0) (2026-06-07)


### Features

* added lru cache ([6bea027](https://github.com/diplodoc-platform/vsc/commit/6bea027bb12c9aab082d6f971034a54f4c765ea6))
* added lru cache ([0dd539d](https://github.com/diplodoc-platform/vsc/commit/0dd539d9bc4e3f5650ebcd3e45573b6edbbbe7ae))

## [0.8.3](https://github.com/diplodoc-platform/vsc/compare/v0.8.2...v0.8.3) (2026-06-05)


### Bug Fixes

* removed vsix ([679e42e](https://github.com/diplodoc-platform/vsc/commit/679e42ee76d23c08f05575412e702910d0bb3793))
* updated schemas ([4b1e556](https://github.com/diplodoc-platform/vsc/commit/4b1e5568fbebbf51a55649afe7607483e68ccf90))
* updated schemas ([fdaf52b](https://github.com/diplodoc-platform/vsc/commit/fdaf52b8095899718dbac1505359e3fe3708fbfe))

## [0.8.2](https://github.com/diplodoc-platform/vsc/compare/v0.8.1...v0.8.2) (2026-06-05)


### Bug Fixes

* fixed bullett list ([211d958](https://github.com/diplodoc-platform/vsc/commit/211d95867881dca9dca103f84b008a8416c697eb))
* fixed bullett list ([6bd80fd](https://github.com/diplodoc-platform/vsc/commit/6bd80fd0c7cde5eb72ecae0dc54c57ba7a1138eb))

## [0.8.1](https://github.com/diplodoc-platform/vsc/compare/v0.8.0...v0.8.1) (2026-06-03)


### Bug Fixes

* fixed includes in schema ([a417a09](https://github.com/diplodoc-platform/vsc/commit/a417a094f8a0b0af9c3d8275824e6b98c14fa3d2))
* fixed includes in schema ([da21a34](https://github.com/diplodoc-platform/vsc/commit/da21a34ced9b858c842f30161dfe07592068d1f1))

## [0.8.0](https://github.com/diplodoc-platform/vsc/compare/v0.7.6...v0.8.0) (2026-06-02)


### Features

* added new logic of toc processing ([87a7107](https://github.com/diplodoc-platform/vsc/commit/87a710738e5623c8536e6a74b2af771302d31c01))
* added new logic of toc processing ([346eb68](https://github.com/diplodoc-platform/vsc/commit/346eb68d0b02dfc3968b127262818fc84f37da11))


### Bug Fixes

* fixed ([1831702](https://github.com/diplodoc-platform/vsc/commit/18317026ccaea0a0a63f71dbe3d236dde0286d87))
* fixed excluded dirs ([9b1381a](https://github.com/diplodoc-platform/vsc/commit/9b1381a544cb2b3b2edbfb23246bc11d346b7135))
* remove vsix ([9a68163](https://github.com/diplodoc-platform/vsc/commit/9a68163be1caae2fffac87f3bbe1012d1a08f3ab))
* updated schema ([068b0a1](https://github.com/diplodoc-platform/vsc/commit/068b0a10503f68e7127e6f754a32e49d5e7d26e4))

## [0.7.6](https://github.com/diplodoc-platform/vsc/compare/v0.7.5...v0.7.6) (2026-06-01)


### Bug Fixes

* fixed MD032 in terms ([dc3e5d6](https://github.com/diplodoc-platform/vsc/commit/dc3e5d6535a8c38f7e57d5635ded9fddcc02b0f3))
* fixed MD032 in terms ([4374be8](https://github.com/diplodoc-platform/vsc/commit/4374be8ce363f410cbcc5ee6ae6bd535cbb7eac0))

## [0.7.5](https://github.com/diplodoc-platform/vsc/compare/v0.7.4...v0.7.5) (2026-05-30)


### Bug Fixes

* fixed frontmatter extension ([468af6e](https://github.com/diplodoc-platform/vsc/commit/468af6e75e176d73fbe2079a613fce0c95ecb463))
* fixed frontmatter extension ([f78ca8d](https://github.com/diplodoc-platform/vsc/commit/f78ca8d1efec8ef25223b72f39b52ffa96ca8b11))

## [0.7.4](https://github.com/diplodoc-platform/vsc/compare/v0.7.3...v0.7.4) (2026-05-28)


### Bug Fixes

* fixed ([9cfdae5](https://github.com/diplodoc-platform/vsc/commit/9cfdae5f123d1a6bcf5444b85500b331e1c1c411))
* fixed ([29fb55f](https://github.com/diplodoc-platform/vsc/commit/29fb55f124f23dfdbc0ed70ccf213dd9fbe73ef8))
* fixed MD041 in includes ([09e9c32](https://github.com/diplodoc-platform/vsc/commit/09e9c32f7eb6565a6c01f9b955578b6d3762e9d3))
* fixed MD041 in includes ([5754aa8](https://github.com/diplodoc-platform/vsc/commit/5754aa854622f1cd1e4d60cd20a9706a19da7ba6))

## [0.7.3](https://github.com/diplodoc-platform/vsc/compare/v0.7.2...v0.7.3) (2026-05-28)


### Bug Fixes

* removed vsix ([359a96b](https://github.com/diplodoc-platform/vsc/commit/359a96b762f1c29627e23352d08e1f910ec31b17))

## [0.7.2](https://github.com/diplodoc-platform/vsc/compare/v0.7.1...v0.7.2) (2026-05-27)


### Bug Fixes

* fixed presets ([57585dd](https://github.com/diplodoc-platform/vsc/commit/57585dd300765d59e36578612a872e257ccab170))
* fixed presets ([7cf5318](https://github.com/diplodoc-platform/vsc/commit/7cf53185dcccd58ba75951d0daf02aba252e347e))
* fixed presets ([bb29198](https://github.com/diplodoc-platform/vsc/commit/bb2919830a50a08b60e5ba6d9461d47bcf167860))
* fixed presets ([b1c934d](https://github.com/diplodoc-platform/vsc/commit/b1c934dfda2929297793ee871c28cdd95d625ca2))
* removed vsix ([d1e0e66](https://github.com/diplodoc-platform/vsc/commit/d1e0e66c4e260b89ca49fda673765d5619f99810))

## [0.7.1](https://github.com/diplodoc-platform/vsc/compare/v0.7.0...v0.7.1) (2026-05-25)


### Bug Fixes

* fixed bugs and optimization ([dc6297e](https://github.com/diplodoc-platform/vsc/commit/dc6297ed183df18cf1db412318b48597f151181a))
* fixed bugs and optimization ([df16739](https://github.com/diplodoc-platform/vsc/commit/df167397e85dbdec6fd90a8a89f54307b2c3a8dc))
* fixed linter ([69caed0](https://github.com/diplodoc-platform/vsc/commit/69caed0de00b0c5accfaa742e713b0cf44b6b56d))
* removed vsix ([d20e461](https://github.com/diplodoc-platform/vsc/commit/d20e461b23df735c1b5025f5c589eef41e998e91))

## [0.7.0](https://github.com/diplodoc-platform/vsc/compare/v0.6.9...v0.7.0) (2026-05-23)


### Features

* added presets module ([b857c24](https://github.com/diplodoc-platform/vsc/commit/b857c247876e5dd57b1b9ea00a2d9490bceb84b9))
* added presets module ([46a5888](https://github.com/diplodoc-platform/vsc/commit/46a58880d0f429a8617012e74c461895c8b6d023))


### Bug Fixes

* fixed tests ([3c8db88](https://github.com/diplodoc-platform/vsc/commit/3c8db885553a484841f2ae11a0810bd9ff7f7df3))

## [0.6.9](https://github.com/diplodoc-platform/vsc/compare/v0.6.8...v0.6.9) (2026-05-19)


### Bug Fixes

* fixed rebase bugs ([3270da0](https://github.com/diplodoc-platform/vsc/commit/3270da06ec66f6d54990e98747b7dd38640ba178))
* fixed rebase problems ([da3762d](https://github.com/diplodoc-platform/vsc/commit/da3762d2087add8e8bd0599613e8628e68b59ca6))
* fixed windows tests ([518ff1b](https://github.com/diplodoc-platform/vsc/commit/518ff1b77e3ed21386322ab739141fff70175477))
* remoded vsix ([752c5df](https://github.com/diplodoc-platform/vsc/commit/752c5df73a55d6e52c82d9743441036ae1abd969))

## [0.6.8](https://github.com/diplodoc-platform/vsc/compare/v0.6.7...v0.6.8) (2026-05-18)


### Bug Fixes

* fixed pc ([ac04bd1](https://github.com/diplodoc-platform/vsc/commit/ac04bd1c333a89f690edc284bbb9e3b82e47cd60))
* fixed pc ([8d358fb](https://github.com/diplodoc-platform/vsc/commit/8d358fba1be3ad128cd35db419e2f3e493cde72b))
* removed vsix ([515de27](https://github.com/diplodoc-platform/vsc/commit/515de27b9af06c7c4173d004de11e3cb2e975b61))

## [0.6.7](https://github.com/diplodoc-platform/vsc/compare/v0.6.6...v0.6.7) (2026-05-14)


### Bug Fixes

* fixed refresh ([8148e2f](https://github.com/diplodoc-platform/vsc/commit/8148e2fdff97ac53aeb5799dc735c58dad4ffa58))
* fixed refresh ([58b93fa](https://github.com/diplodoc-platform/vsc/commit/58b93facdb202647993a2f0a2fb5c0563d8d8f88))

## [0.6.6](https://github.com/diplodoc-platform/vsc/compare/v0.6.5...v0.6.6) (2026-05-14)


### Bug Fixes

* fixed bugs ([f848a27](https://github.com/diplodoc-platform/vsc/commit/f848a27e468cbaeff323bc4ca6f2ec28aa54837a))
* fixed bugs ([4640eb6](https://github.com/diplodoc-platform/vsc/commit/4640eb6fb909d49a40f62b0ff9ca92ee49ae9624))
* fixed git ([ea57fb0](https://github.com/diplodoc-platform/vsc/commit/ea57fb0c6e6850d04b9516463484c813bf3ce44e))
* fixed linter and sonar ([81819df](https://github.com/diplodoc-platform/vsc/commit/81819df5c2442a16fc28b38880e0869221b64801))
* fixed notes ([e7e47ac](https://github.com/diplodoc-platform/vsc/commit/e7e47aca858a5856cf2cd4b38df21445f36e4fda))
* fixed sonar ([f567e72](https://github.com/diplodoc-platform/vsc/commit/f567e72611d15fb894ff31a5f03d28d56c9a670d))
* fixed workflows ([4938ca3](https://github.com/diplodoc-platform/vsc/commit/4938ca3ecc0c29182edc8663e12e2e3a2b408e04))

## [0.6.5](https://github.com/diplodoc-platform/vsc/compare/v0.6.4...v0.6.5) (2026-05-06)


### Bug Fixes

* fixed ([3de7f69](https://github.com/diplodoc-platform/vsc/commit/3de7f69209fb4d42f0d55b16fc4801fc2da6e5c8))
* fixed links ([02509a6](https://github.com/diplodoc-platform/vsc/commit/02509a699810da11e1a4a33d15983c6538cd8545))
* fixed tests ([281b36e](https://github.com/diplodoc-platform/vsc/commit/281b36e10e81e7d7e45fcc8306c09deff2e1d97c))

## [0.6.4](https://github.com/diplodoc-platform/vsc/compare/v0.6.3...v0.6.4) (2026-05-06)


### Bug Fixes

* fixed ([b624b96](https://github.com/diplodoc-platform/vsc/commit/b624b96cd86c7168e21fdfd0bfa771b1185eb88a))
* fixed renaming and deleting links ([eb081c3](https://github.com/diplodoc-platform/vsc/commit/eb081c34f676db3c697374cc06d8c27cb80fbb80))
* fixed tests ([486f540](https://github.com/diplodoc-platform/vsc/commit/486f5404f69f32d98d70fa544a3ca9ec24da1dd5))

## [0.6.3](https://github.com/diplodoc-platform/vsc/compare/v0.6.2...v0.6.3) (2026-05-05)


### Bug Fixes

* fixed ([a9282ac](https://github.com/diplodoc-platform/vsc/commit/a9282ac7692ac12467c21efa1da72edbcf8e6a20))
* fixed md rules ([9d93d78](https://github.com/diplodoc-platform/vsc/commit/9d93d7883d3b9ba16e26a974a134e5dfbca803a1))

## [0.6.2](https://github.com/diplodoc-platform/vsc/compare/v0.6.1...v0.6.2) (2026-05-05)


### Bug Fixes

* fixed ([8c0ab90](https://github.com/diplodoc-platform/vsc/commit/8c0ab904884ca0e0c04722c3a899be0ce206d5e7))
* fixed links module ([6a37d3e](https://github.com/diplodoc-platform/vsc/commit/6a37d3ec39a04a6b2dc540fdaa90a464d373161a))
* fixed links module ([afbf2c4](https://github.com/diplodoc-platform/vsc/commit/afbf2c4d29f2d9c4d4cc225107c48f63c0544fe5))
* fixed linter ([3b892b1](https://github.com/diplodoc-platform/vsc/commit/3b892b1c72ccf99d9739e6fcaed53ff989cd3cb8))
* fixed not-link fields ([24e4c9f](https://github.com/diplodoc-platform/vsc/commit/24e4c9fd16a5de2b7ad0e250a1e2fda59f7485b1))
* fixed not-link fields ([bc2f24c](https://github.com/diplodoc-platform/vsc/commit/bc2f24cd9d97d958bfb315056b74022be830dbd8))
* some fixes ([5e33074](https://github.com/diplodoc-platform/vsc/commit/5e330741aa316b3b6c7b8fe5c39263028fec1f7b))
* some fixes ([2b85018](https://github.com/diplodoc-platform/vsc/commit/2b850181548bb190f2c10ad2fed8b1ff5a7a0b8d))

## [0.6.1](https://github.com/diplodoc-platform/vsc/compare/v0.6.0...v0.6.1) (2026-05-05)


### Bug Fixes

* fixed directive bug ([d1de092](https://github.com/diplodoc-platform/vsc/commit/d1de092d85f8092769a2b68a3a95005d9f602752))
* fixed directive bug ([ed744c8](https://github.com/diplodoc-platform/vsc/commit/ed744c8dfa7fbe8eb8d6471f46cb50dd1b41046a))
* fixed pc links ([5cb4376](https://github.com/diplodoc-platform/vsc/commit/5cb4376efe919e88564b197e5ae6dba480eb306a))
* fixed pc-links ([5cad558](https://github.com/diplodoc-platform/vsc/commit/5cad558b26164343204649842b31c57abd6d9893))
* removed unnecessary plugins from Markdown Editor ([9e4a0d2](https://github.com/diplodoc-platform/vsc/commit/9e4a0d20dcaac79f6248c0a60613332457306c22))
* removed unnecessary plugins from Markdown Editor ([d80a593](https://github.com/diplodoc-platform/vsc/commit/d80a593c40751fcc05f7c381184fa4a68052d0fc))

## 0.6.0 (2026-05-04)

## What's Changed
* chore: removed vsix by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/64
* feat: added links module by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/67
* feat: added orphan module by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/68


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.5.3...v0.6.0

## 0.5.3 (2026-04-30)

## What's Changed
* fix: minified bundle by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/61
* fix: fixed vsix by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/63


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.5.2...v0.5.3

## 0.5.2 (2026-04-29)

## What's Changed
* fix: color highlighting in files has been added by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/59


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.5.1...v0.5.2

## 0.5.1 (2026-04-29)

## What's Changed
* fix: getting settings from .yfmlint during validation by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/57


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.5.0...v0.5.1

## 0.5.0 (2026-04-28)

## What's Changed
* feat: added html and pc entensions by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/53
* feat: added PC yaml editor by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/56


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.4.2...v0.5.0

## 0.4.2 (2026-04-26)

## What's Changed
* fix: added useEditor by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/49


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.4.1...v0.4.2

## 0.4.1 (2026-04-23)

## What's Changed
* fix: configure editor mode by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/47


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.4.0...v0.4.1

## 0.4.0 (2026-04-23)

## What's Changed
* feat: updated shortcuts and added frontmatter and includes extension by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/45


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.3.0...v0.4.0

## 0.3.0 (2026-04-21)

## What's Changed
* feat: added init by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/43


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.2.3...v0.3.0

## 0.2.3 (2026-04-21)

## What's Changed
* fix: fixed validation by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/40


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.2.2...v0.2.3

## 0.2.2 (2026-04-13)

## What's Changed
* fix: fixed validation by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/34
* fix: fixed vsix update by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/36
* fix: fixed vsix update by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/37


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.2.1...v0.2.2

## 0.2.1 (2026-04-13)

## What's Changed
* fix: fixed vsix update by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/28
* fix: fixed vsix by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/30
* fix: fixed vsix update by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/31
* fix: fixed vsix update by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/32
* fix: fixed vsix update by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/33


**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.2.0...v0.2.1

## 0.2.0 (2026-04-13)

## What's Changed
* feat: sidebar updated by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/20
* feat: added workflows and tests by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/22
* fix: updated workflows by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/23
* chore: fixed node-version by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/24
* chore: fixed release by @separatrixxx in https://github.com/diplodoc-platform/vsc/pull/25
* fix(deps): Update @diplodoc/yfmlint@1.7.0 by @yc-ui-bot in https://github.com/diplodoc-platform/vsc/pull/26
* chore(schemas): update schemas from @diplodoc/cli by @yc-ui-bot in https://github.com/diplodoc-platform/vsc/pull/27

## New Contributors
* @yc-ui-bot made their first contribution in https://github.com/diplodoc-platform/vsc/pull/26

**Full Changelog**: https://github.com/diplodoc-platform/vsc/compare/v0.1.0...v0.2.0

## 0.1.0 (2026-04-11)


### Features

* added validation ([4d8afc0](https://github.com/diplodoc-platform/vsc/commit/4d8afc0af860af348f1ac1485d26841c61a16bbc))


### Bug Fixes

* added merge schemas script ([e6b2dd6](https://github.com/diplodoc-platform/vsc/commit/e6b2dd63226272bfee3e21a8f908917404e37d9c))
* added shortcuts ([765beab](https://github.com/diplodoc-platform/vsc/commit/765beab2122e2c7ace351b16a475793179a64e3d))
* added toc-editor, main sidebar and base validation ([a9eeca1](https://github.com/diplodoc-platform/vsc/commit/a9eeca1baf1fc22b4fbc3ddbf99a3dcf9e4090c4))
* fixed name ([f41d053](https://github.com/diplodoc-platform/vsc/commit/f41d053fdca0b4d2de779bfde901143ff0b553e4))
* init ([b50e56c](https://github.com/diplodoc-platform/vsc/commit/b50e56c98054d3927631e22097f9e174389ab9a2))
* updated editors ([03e52a5](https://github.com/diplodoc-platform/vsc/commit/03e52a526befce6efbb1303cedcfc378feedf063))
