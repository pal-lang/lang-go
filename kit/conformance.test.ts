// The lang conformance kit as a plugin author runs it (`@pal-lang/sdk/testing`'s `conformance`), every case. Run alone with
// `npm run kit`: it fails on the cases the README lists, where Go has no form the fixture asks for.
import { adapterFromSpec, conformance, host } from "@pal-lang/sdk/testing";
import go from "../src/index.js";

conformance(await adapterFromSpec(go, host), { sources: new URL("../../conformance/", import.meta.url), extension: ".go" });
