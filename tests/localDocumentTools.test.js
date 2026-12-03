import assert from "node:assert/strict";
import test from "node:test";
import { strFromU8, unzipSync } from "fflate";
import { createDocxBlob, createPptxBlob, createXlsxBlob } from "../src/localDocumentTools.js";

async function archiveEntries(blob) {
  return unzipSync(new Uint8Array(await blob.arrayBuffer()));
}

test("DOCX export packages escaped paragraphs as Word document content", async () => {
  const entries = await archiveEntries(createDocxBlob(["A < B & C"]));
  const document = strFromU8(entries["word/document.xml"]);

  assert.match(document, /A &lt; B &amp; C/);
  assert.match(strFromU8(entries["[Content_Types].xml"]), /wordprocessingml\.document\.main\+xml/);
});

test("XLSX export creates valid inline-string cells", async () => {
  const entries = await archiveEntries(createXlsxBlob([["Name", "Value"], ["Sample", "42"]]));
  const sheet = strFromU8(entries["xl/worksheets/sheet1.xml"]);

  assert.match(sheet, /<c r="A1" t="inlineStr">/);
  assert.match(sheet, /<c r="B2" t="inlineStr">.*42/s);
});

test("PPTX export creates one linked slide for each source page", async () => {
  const entries = await archiveEntries(createPptxBlob(["First page", "Second page"]));
  const presentation = strFromU8(entries["ppt/presentation.xml"]);

  assert.equal(Object.keys(entries).filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path)).length, 2);
  assert.match(presentation, /<p:sldId id="256" r:id="rId2"\/>/);
  assert.match(presentation, /<p:sldId id="257" r:id="rId3"\/>/);
});

test("PPTX theme includes three styles in each required format list", async () => {
  const entries = await archiveEntries(createPptxBlob(["First page"]));
  const theme = strFromU8(entries["ppt/theme/theme1.xml"]);
  const requiredStyles = [
    ["fillStyleLst", /<a:solidFill>/g],
    ["lnStyleLst", /<a:ln /g],
    ["effectStyleLst", /<a:effectStyle>/g],
    ["bgFillStyleLst", /<a:solidFill>/g],
  ];

  for (const [listName, stylePattern] of requiredStyles) {
    const list = theme.match(new RegExp(`<a:${listName}>([\\s\\S]*?)</a:${listName}>`))?.[1] ?? "";
    assert.equal(list.match(stylePattern)?.length ?? 0, 3, `${listName} must contain three entries`);
  }
});
