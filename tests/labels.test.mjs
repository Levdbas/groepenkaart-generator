import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { jsPDF } from 'jspdf';

const sources = await Promise.all(['warnings', 'rcd', 'labels'].map((name) =>
   readFile(new URL(`../src/js/${name}.js`, import.meta.url), 'utf8')));
const plain = (value) => JSON.parse(JSON.stringify(value));

function setup() {
   let document;
   const images = [];
   const window = {
      jspdf: {
         jsPDF: function (options) {
            document = new jsPDF(options);
            document.save = (filename) => { document.savedFilename = filename; };
            document.addImage = (...args) => { images.push(args); return document; };
            return document;
         }
      }
   };
   const context = vm.createContext({ window });
   sources.forEach((source) => vm.runInContext(source, context));
   return { labels: window.GroepenkaartLabels, document: () => document, images };
}

const item = (rail, slot, width = 1, extra = {}) => ({ rail, slot, width, text: String(slot), description: 'Keuken', color: null, phases: [], ...extra });
const box = (items, extra = {}) => ({ number: '1', name: 'Meterkast', rails: 2, railWidth: 12, items, ...extra });
const options = { moduleWidth: 17.5, gap: 0, height: 13 };

test('a strip starts at the first module, ends at the last and has cut marks on every module boundary', () => {
   const { labels } = setup();
   const pages = plain(labels.plan([box([item(1, 3), item(1, 4, 2), item(1, 8)])], options));
   assert.equal(pages.length, 1);
   assert.equal(pages[0].strips.length, 1);
   const [strip] = pages[0].strips;
   assert.deepEqual(strip.cells.map((cell) => [cell.x, cell.width, cell.item && cell.item.slot]),
      [[10, 17.5, 3], [27.5, 35, 4], [62.5, 35, null], [97.5, 17.5, 8]],
      'free slots between modules stay blank so the strip keeps the module spacing');
   assert.deepEqual(strip.marks, [10, 27.5, 62.5, 97.5, 115]);
   assert.equal(strip.caption, 'Kast 1 – Meterkast · rail 1');
});

test('each rail gets its own strip and empty rails are skipped', () => {
   const { labels } = setup();
   const pages = plain(labels.plan([box([item(2, 1)]), box([item(1, 1)], { number: '2', name: '' })], options));
   assert.deepEqual(pages[0].strips.map((strip) => strip.caption), ['Kast 1 – Meterkast · rail 2', 'Kast 2 · rail 1']);
   assert.deepEqual(plain(labels.plan([box([])], options)), []);
});

test('a rail wider than the sheet continues on a next strip and strips fill the pages', () => {
   const { labels } = setup();
   const wide = box(Array.from({ length: 20 }, (_, index) => item(1, index + 1)), { railWidth: 20, rails: 1 });
   const [page] = plain(labels.plan([wide], options));
   assert.deepEqual(page.strips.map((strip) => strip.cells.length), [15, 5], '277 mm holds 15 modules of 17.5 mm');
   assert.equal(page.strips[1].caption, 'Kast 1 – Meterkast · rail 1 (vervolg)');
   assert.equal(page.strips[1].cells[0].x, 10);
   const many = box(Array.from({ length: 10 }, (_, index) => item(index + 1, 1)), { rails: 10 });
   const pages = plain(labels.plan([many], options));
   assert.deepEqual(pages.map((entry) => entry.strips.length), [7, 3]);
   assert.ok(pages[0].strips.every((strip, index) => index === 0 || strip.y > pages[0].strips[index - 1].y));
});

test('the module width decides the strip width and the number of modules per strip', () => {
   const { labels } = setup();
   const [page] = plain(labels.plan([box([item(1, 1, 2), item(1, 3)])], { moduleWidth: 20, gap: 0, height: 13 }));
   assert.deepEqual(page.strips[0].cells.map((cell) => cell.width), [40, 20]);
   const wide = box(Array.from({ length: 12 }, (_, index) => item(1, index + 1)), { rails: 1 });
   assert.deepEqual(plain(labels.plan([wide], { moduleWidth: 30, gap: 1, height: 13 }))[0].strips.map((strip) => strip.cells.length), [8, 4],
      '9 labels of 30 mm and 8 gaps of 1 mm need 278 mm, which is more than the 277 mm of the sheet');
});

test('a label is as wide as the width that is set, the gap only adds space between labels', () => {
   const { labels } = setup();
   const items = [item(1, 1), item(1, 2, 2), item(1, 4)];
   const [strip] = plain(labels.plan([box(items)], { moduleWidth: 18, gap: 1, height: 13 }))[0].strips;
   assert.deepEqual(strip.cells.map((cell) => [cell.x, cell.width - 1]), [[10, 18], [29, 37], [67, 18]],
      'one module is 18 mm, two modules are 18 + 1 + 18 mm and the next module keeps the pitch of 19 mm');
   assert.deepEqual(strip.marks, [10, 28, 29, 66, 67, 85], 'cut marks on both sides of every gap');
   const [flush] = plain(labels.plan([box(items)], { moduleWidth: 19, gap: 0, height: 13 }))[0].strips;
   assert.deepEqual(flush.cells.map((cell) => cell.width), [19, 38, 19]);
   assert.deepEqual(flush.marks, [10, 29, 67, 86], 'without a gap neighbouring labels share a mark');
});

test('the height of the labels decides the height of a strip and the number of strips per page', () => {
   const { labels } = setup();
   const many = box(Array.from({ length: 10 }, (_, index) => item(index + 1, 1)), { rails: 10 });
   const perPage = (height) => plain(labels.plan([many], { moduleWidth: 17.5, gap: 0, height }))[0].strips.length;
   assert.equal(perPage(13), 7);
   assert.ok(perPage(8) > 7);
   assert.ok(perPage(30) < 7);
   const [page] = plain(labels.plan([box([item(1, 1), item(2, 1)])], { moduleWidth: 17.5, gap: 0, height: 20 }));
   assert.equal(page.strips[1].y - page.strips[0].y, 5.5 + 5 + 20 + 2.5);
});

test('the sheet asks to print at 100% on one side of the paper', () => {
   const { labels, document } = setup();
   labels.download([box([item(1, 1)])], options);
   const catalog = document().output();
   assert.match(catalog, /\/PrintScaling\s*\/None/);
   assert.match(catalog, /\/Duplex\s*\/Simplex/);
});

test('downloading draws an A4 landscape sheet with the labels and cut marks', () => {
   const { labels, document } = setup();
   const boxes = [box([
      item(1, 1, 1, { text: 'A1 · 1', description: 'Keuken en badkamer met een erg lange omschrijving', color: '#ed8c01', phases: ['L1'] }),
      item(1, 2, 2, { text: '2', description: '' })
   ])];
   assert.equal(labels.download(boxes, options), true);
   const doc = document();
   assert.equal(doc.savedFilename, 'groepenkaart-etiketten.pdf');
   assert.equal(doc.getNumberOfPages(), 1);
   assert.deepEqual([doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight()].map(Math.round), [297, 210]);
   const text = doc.internal.pages[1].join('\n');
   assert.ok(text.includes('Kast 1'));
   assert.equal(labels.download([box([])], options), false, 'nothing to label');
});

test('warning cards follow the strips, one per installation of each box', () => {
   const { labels } = setup();
   const boxes = [box([item(1, 1)], { warnings: ['ev', 'battery'] }), box([item(1, 1)], { number: '2', name: '', warnings: ['ev'] })];
   const [page] = plain(labels.plan(boxes, options));
   assert.equal(page.strips.length, 2);
   assert.deepEqual(page.cards.map((card) => [card.id, card.caption[0]]),
      [['ev', 'Kast 1 – Meterkast'], ['battery', 'Kast 1 – Meterkast'], ['ev', 'Kast 2']]);
   assert.deepEqual(page.cards.map((card) => card.x), [10, 44, 78]);
   assert.ok(page.cards.every((card) => card.y > page.strips[1].labelTop + 13), 'below the last strip');
   assert.ok(page.cardHeading < page.cards[0].y);
});

test('boxes without strips still get a page for their warning cards, which wrap to rows and pages', () => {
   const { labels } = setup();
   const [page] = plain(labels.plan([box([], { warnings: ['pv'] })], options));
   assert.deepEqual([page.strips.length, page.cards.length], [0, 1]);
   const many = Array.from({ length: 40 }, (_, index) => box([], { number: String(index + 1), warnings: ['pv'] }));
   const pages = plain(labels.plan(many, options));
   assert.deepEqual(pages.map((entry) => entry.cards.length), [32, 8], '8 cards per row, 4 rows per page');
   assert.equal(pages[0].cards[8].x, 10);
   assert.ok(pages[0].cards[8].y > pages[0].cards[0].y);
   assert.deepEqual(plain(labels.plan([box([], { warnings: [] })], options)), []);
});

test('downloading draws the warning cards, with the icon when it is loaded', () => {
   const { labels, document, images } = setup();
   const boxes = [box([item(1, 1)], { warnings: ['pv', 'battery'] })];
   assert.equal(labels.download(boxes, options, [{ width: 100, height: 50 }, null, null]), true);
   const text = document().internal.pages[1].join('\n');
   assert.ok(text.includes('Waarschuwingen'));
   assert.ok(text.includes('EOS'), 'the badge stands in for an icon that is not loaded');
   assert.equal(images.length, 1, 'only the loaded icon is drawn as an image');
   const [, , x, y, width, height] = images[0];
   assert.equal(width / height, 2, 'the icon keeps its proportions');
   assert.ok(width <= 22 && x >= 10 && y > 15);
   assert.equal(labels.download([box([], { warnings: ['pv'] })], options, []), true, 'warnings alone are enough for a sheet');
});
