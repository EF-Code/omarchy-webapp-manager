const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../WebAppModel.js"), "utf8");
const sandbox = { module: { exports: {} } };
vm.runInNewContext(source.replace(/^\.pragma library\s*\n/, ""), sandbox);
const Model = sandbox.module.exports;

const tests = [
  ["valid UTF-8 boundary", () => {
    assert.equal(Model.utf8Bytes("é".repeat(60)), 120);
    assert.equal(Model.normalizeName("é".repeat(60)).ok, true);
    assert.equal(Model.normalizeName("é".repeat(61)).ok, false);
  }],
  ["invalid empty form fields", () => {
    assert.equal(Model.normalizeName("").ok, false);
    assert.equal(Model.normalizeUrl("").ok, false);
    assert.equal(Model.normalizeIcon("").ok, true);
  }],
  ["normal HTTP form input", () => {
    assert.equal(Model.normalizeUrl("example.com").value, "https://example.com");
    assert.equal(Model.normalizeUrl(" HTTPS://example.com/path ").value, "HTTPS://example.com/path");
    assert.equal(Model.normalizeIcon("example-icon").value, "example-icon");
  }],
  ["bounded app list", () => {
    const values = Array.from({ length: 257 }, (_, i) => ({ desktopFile: "/tmp/" + i + ".desktop", name: "App " + i }));
    assert.equal(Model.normalizeApps(values).length, 256);
    assert.equal(Model.normalizeApps([{}]).length, 0);
    assert.equal(Model.normalizeApps(null).length, 0);
  }],
  ["sort and filter", () => {
    const apps = Model.normalizeApps([
      { desktopFile: "/tmp/b.desktop", name: "Beta", url: "https://beta.example" },
      { desktopFile: "/tmp/a.desktop", name: "Alpha", url: "https://alpha.example" },
    ]);
    assert.equal(apps[0].name, "Alpha");
    assert.equal(Model.filteredApps(apps, "BETA").length, 1);
    assert.equal(Model.filteredApps(apps, "alpha.example")[0].name, "Alpha");
  }],
  ["literal model metadata", () => {
    const app = Model.normalizeApps([{ desktopFile: "/tmp/test.desktop", name: "A & B", icon: "example", status: "healthy" }])[0];
    assert.equal(app.name, "A & B");
    assert.equal(Model.iconText(app), "E");
    assert.equal(Model.statusLabel(app), "Healthy");
  }],
  ["response decoding", () => {
    assert.equal(Model.parseResponse('{"ok":true}').ok, true);
    assert.equal(Model.parseResponse("not-json").ok, false);
    assert.equal(Model.parseResponse("null").ok, false);
  }],
  ["manifest bindings", () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../manifest.json"), "utf8"));
    for (const name of ["BarWidget.qml", "Panel.qml"]) {
      const qml = fs.readFileSync(path.join(__dirname, "..", name), "utf8");
      assert.ok(qml.includes('moduleName: "' + manifest.id + '"'));
      assert.ok(qml.includes("import qs.Commons as Commons"));
      assert.ok(!/(^|[^.\w])(Color|Style|Util)\./m.test(qml));
    }
  }],
];
for (const [label, test] of tests) {
  test();
  console.log("PASS", label);
}
console.log(tests.length + "/" + tests.length + " model and manifest checks passed");
