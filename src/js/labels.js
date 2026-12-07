(function () {
   'use strict';

   // A sticker sheet (A4, landscape) with one label per module. Every rail of a box becomes a strip: the labels sit
   // side by side at the width of the modules they belong under, with grey cut marks on the module boundaries above and
   // below the strip. Cut the strips from the sheet, then cut at the marks, or stick a strip on as a whole.
   //
   // A box is {number, name, rails, railWidth, items, warnings}. An item is {rail, slot, width, text, description, color,
   // phases}; warnings lists the ids of the installations of the box, including those of the boxes it feeds. Each one
   // becomes a warning card to stick on the box after the strips.
   // The options are {moduleWidth, gap, height} in mm. A label of one module is moduleWidth wide and the next one starts
   // moduleWidth + gap further, so a label over n modules is n * moduleWidth + (n - 1) * gap wide and stays above its
   // modules. The sheet asks the PDF viewer to print at 100% on one side of the paper.

   const PAGE_WIDTH = 297;
   const PAGE_HEIGHT = 210;
   const MARGIN = 10;
   const TOP = 15;
   const CAPTION_HEIGHT = 5.5;
   const MARK_LENGTH = 2.5;
   const BLOCK_GAP = 2.5;
   const PADDING = 0.8;
   const MM_PER_PT = 25.4 / 72;
   const NUMBER_MAX = 9;
   const NUMBER_MIN = 5;
   const DESCRIPTION_MAX = 6.5;
   const DESCRIPTION_MIN = 4.5;
   const PHASE_SIZE = 4.5;
   const PHASE_HEIGHT = 2.4;
   const CARD_SIZE = 30;
   const CARD_GAP = 4;
   const CARD_HEADING = 6;
   const CARD_ROW = CARD_SIZE + 4.5 + 3;
   const CARD_COLOR = [180, 35, 24];
   const MARK_COLOR = [150, 150, 150];
   const TEXT_COLOR = [30, 30, 30];

   const limits = {
      minModuleWidth: 10, maxModuleWidth: 30, defaultModuleWidth: 17.5, minGap: 0, maxGap: 5, defaultGap: 0.5,
      minHeight: 8, maxHeight: 40, defaultHeight: 13
   };

   function blockHeight(options) {
      return CAPTION_HEIGHT + MARK_LENGTH * 2 + options.height + BLOCK_GAP;
   }

   // The cells of one rail from slot 1 to the end: a module, or a run of free slots.
   function railCells(items, railWidth) {
      const cells = [];
      let slot = 1;
      while (slot <= railWidth) {
         const item = items.find(function (candidate) { return candidate.slot === slot; });
         if (item) {
            cells.push({ slot: slot, width: item.width, item: item });
            slot += item.width;
         } else {
            const last = cells[cells.length - 1];
            if (last && !last.item) last.width += 1;
            else cells.push({ slot: slot, width: 1, item: null });
            slot += 1;
         }
      }
      return cells;
   }

   // Splits the cells into strips of at most maxSlots modules. Free slots may be cut anywhere, a module stays whole.
   function chunk(cells, maxSlots) {
      const chunks = [];
      let current = [];
      let used = 0;
      cells.forEach(function (cell) {
         let rest = cell;
         while (rest) {
            const room = maxSlots - used;
            if (rest.width <= room) {
               current.push(rest);
               used += rest.width;
               rest = null;
            } else if (!rest.item && room > 0) {
               current.push({ slot: rest.slot, width: room, item: null });
               rest = { slot: rest.slot + room, width: rest.width - room, item: null };
               chunks.push(current);
               current = [];
               used = 0;
            } else if (current.length) {
               chunks.push(current);
               current = [];
               used = 0;
            } else {
               // A module wider than the sheet cannot be split; it gets a strip of its own.
               current.push(rest);
               used = rest.width;
               rest = null;
            }
         }
      });
      if (current.length) chunks.push(current);
      return chunks;
   }

   function trimmed(cells) {
      let start = 0;
      let end = cells.length;
      while (start < end && !cells[start].item) start++;
      while (end > start && !cells[end - 1].item) end--;
      return cells.slice(start, end);
   }

   function boxTitle(box) {
      return 'Kast ' + box.number + (box.name ? ' – ' + box.name : '');
   }

   function caption(box, rail, part) {
      return [boxTitle(box), 'rail ' + rail + (part > 0 ? ' (vervolg)' : '')].join(' · ');
   }

   // Puts the warning cards of all boxes on the pages after the strips, in rows under a heading.
   function planCards(boxes, pages, blockSize) {
      const definitions = window.GroepenkaartWarnings.definitions;
      const cards = [];
      boxes.forEach(function (box) {
         (box.warnings || []).forEach(function (id) {
            const index = definitions.findIndex(function (definition) { return definition.id === id; });
            if (index >= 0) cards.push({ id: id, index: index, caption: [boxTitle(box), definitions[index].label] });
         });
      });
      if (!cards.length) return;
      let page = pages[pages.length - 1];
      let y = page ? TOP + page.strips.length * blockSize : 0;
      function startPage() {
         page = { strips: [], cards: [] };
         pages.push(page);
         y = TOP;
      }
      if (!page || y + CARD_HEADING + CARD_ROW > PAGE_HEIGHT - MARGIN) startPage();
      page.cardHeading = y;
      y += CARD_HEADING;
      let x = MARGIN;
      cards.forEach(function (card) {
         if (x + CARD_SIZE > PAGE_WIDTH - MARGIN + 1e-9) {
            x = MARGIN;
            y += CARD_ROW;
         }
         if (y + CARD_ROW > PAGE_HEIGHT - MARGIN) {
            startPage();
            page.cardHeading = y;
            y += CARD_HEADING;
            x = MARGIN;
         }
         page.cards.push({ x: x, y: y, size: CARD_SIZE, id: card.id, index: card.index, caption: card.caption });
         x += CARD_SIZE + CARD_GAP;
      });
   }

   /**
    * Places the strips and warning cards on pages. Returns [{strips, cards, cardHeading}] with positions in mm. A strip is
    * {caption, y, labelTop, cells, marks}: a cell is {x, width, item} and takes a whole number of module pitches, its label
    * is the cell narrowed by the gap; marks are the x positions of the cut marks, on the edges of the labels. A card is
    * {x, y, size, id, index, caption}.
    */
   function plan(boxes, options) {
      const pitch = options.moduleWidth + options.gap;
      const maxSlots = Math.max(1, Math.floor((PAGE_WIDTH - MARGIN * 2 + options.gap) / pitch + 1e-9));
      const strips = [];
      boxes.forEach(function (box) {
         for (let rail = 1; rail <= box.rails; rail++) {
            const items = box.items.filter(function (item) { return item.rail === rail; });
            if (!items.length) continue;
            chunk(railCells(items, box.railWidth), maxSlots).forEach(function (cells, part) {
               const used = trimmed(cells);
               if (!used.length) return;
               const first = used[0].slot;
               const placed = used.map(function (cell) {
                  return { x: MARGIN + (cell.slot - first) * pitch, width: cell.width * pitch, item: cell.item };
               });
               const marks = [];
               placed.forEach(function (cell) {
                  if (!cell.item) return;
                  [cell.x, cell.x + cell.width - options.gap].forEach(function (x) {
                     if (!marks.some(function (mark) { return Math.abs(mark - x) < 1e-6; })) marks.push(x);
                  });
               });
               strips.push({ caption: caption(box, rail, part), cells: placed, marks: marks });
            });
         }
      });
      const blockSize = blockHeight(options);
      const perPage = Math.max(1, Math.floor((PAGE_HEIGHT - MARGIN - TOP) / blockSize));
      const pages = [];
      strips.forEach(function (strip, index) {
         if (index % perPage === 0) pages.push({ strips: [], cards: [] });
         const top = TOP + (index % perPage) * blockSize;
         strip.y = top;
         strip.labelTop = top + CAPTION_HEIGHT + MARK_LENGTH;
         pages[pages.length - 1].strips.push(strip);
      });
      planCards(boxes, pages, blockSize);
      return pages;
   }

   function setFont(doc, size, style) {
      doc.setFont('helvetica', style || 'normal');
      doc.setFontSize(size);
   }

   function ellipsize(doc, text, width) {
      if (doc.getTextWidth(text) <= width) return text;
      let end = text.length;
      while (end > 0 && doc.getTextWidth(text.slice(0, end) + '...') > width) end--;
      return end > 0 ? text.slice(0, end) + '...' : '';
   }

   // The largest size, down to a minimum, at which the text fits on one line.
   function fitSize(doc, text, width, max, min, style) {
      let size = max;
      setFont(doc, size, style);
      while (size > min && doc.getTextWidth(text) > width) {
         size -= 0.5;
         setFont(doc, size, style);
      }
      return size;
   }

   // Wraps the description at the largest size that fits; at the smallest size it is cut off with dots.
   function describe(doc, text, width, height) {
      for (let size = DESCRIPTION_MAX; size >= DESCRIPTION_MIN; size -= 0.5) {
         setFont(doc, size);
         const lines = doc.splitTextToSize(text, width);
         const lineHeight = size * MM_PER_PT * 1.15;
         if (lines.length * lineHeight <= height && lines.every(function (line) { return doc.getTextWidth(line) <= width; })) {
            return { size: size, lineHeight: lineHeight, lines: lines };
         }
      }
      setFont(doc, DESCRIPTION_MIN);
      const lineHeight = DESCRIPTION_MIN * MM_PER_PT * 1.15;
      const all = doc.splitTextToSize(text, width);
      const count = Math.max(0, Math.floor(height / lineHeight));
      const lines = all.slice(0, count);
      if (lines.length && all.length > count) lines[lines.length - 1] += '...';
      return { size: DESCRIPTION_MIN, lineHeight: lineHeight, lines: lines.map(function (line) { return ellipsize(doc, line, width); }) };
   }

   function drawLabel(doc, rcd, item, x, y, width, height) {
      const inner = width - PADDING * 2;
      let textColor = TEXT_COLOR;
      if (item.color) {
         doc.setFillColor.apply(doc, rcd.rgb(item.color));
         doc.roundedRect(x, y, width, height, 0.6, 0.6, 'F');
         textColor = rcd.rgb(rcd.textColor(item.color));
      }
      doc.setTextColor.apply(doc, textColor);
      const center = x + width / 2;
      let top = y + PADDING;
      if (item.text) {
         const size = fitSize(doc, item.text, inner, NUMBER_MAX, NUMBER_MIN, 'bold');
         const lineHeight = size * MM_PER_PT * 1.2;
         doc.text(ellipsize(doc, item.text, inner), center, top + lineHeight / 2, { align: 'center', baseline: 'middle' });
         top += lineHeight + 0.4;
      }
      const phases = item.phases || [];
      const reserved = phases.length ? PHASE_HEIGHT : 0;
      if (item.description) {
         const block = describe(doc, item.description, inner, y + height - PADDING - reserved - top);
         setFont(doc, block.size);
         block.lines.forEach(function (line, index) {
            doc.text(line, center, top + block.lineHeight * (index + 0.5), { align: 'center', baseline: 'middle' });
         });
      }
      if (!phases.length) return;
      setFont(doc, PHASE_SIZE);
      doc.text(phases.join(' '), center, y + height - 2, { align: 'center', baseline: 'middle' });
      // The colored bottom edge of the phase column in the PDF.
      const segment = inner / phases.length;
      doc.saveGraphicsState();
      doc.setLineWidth(0.8);
      phases.forEach(function (phase, index) {
         doc.setDrawColor.apply(doc, rcd.rgb(rcd.phaseColors[phase]).map(function (channel) { return String(channel / 255); }));
         doc.line(x + PADDING + index * segment, y + height - 0.4, x + PADDING + (index + 1) * segment, y + height - 0.4);
      });
      doc.restoreGraphicsState();
   }

   // The red-edged card of the PDF. Without a loaded image the badge text stands in for the icon.
   function drawCard(doc, card, image) {
      const definition = window.GroepenkaartWarnings.definitions[card.index];
      doc.setDrawColor.apply(doc, CARD_COLOR);
      doc.setLineWidth(0.6);
      doc.roundedRect(card.x, card.y, card.size, card.size, 2, 2);
      const naturalWidth = image && (image.naturalWidth || image.width);
      const naturalHeight = image && (image.naturalHeight || image.height);
      if (naturalWidth && naturalHeight) {
         const room = card.size - 8;
         const ratio = naturalWidth / naturalHeight;
         const width = Math.min(room, room * ratio);
         const height = width / ratio;
         doc.addImage(image, 'PNG', card.x + (card.size - width) / 2, card.y + (card.size - height) / 2, width, height);
      } else {
         setFont(doc, 16, 'bold');
         doc.setTextColor.apply(doc, CARD_COLOR);
         doc.text(definition.badge, card.x + card.size / 2, card.y + card.size / 2, { align: 'center', baseline: 'middle' });
      }
      doc.setTextColor(120, 120, 120);
      card.caption.forEach(function (text, line) {
         fitSize(doc, text, card.size, 6, 4.5);
         doc.text(ellipsize(doc, text, card.size), card.x + card.size / 2, card.y + card.size + 1.8 + line * 2.4, { align: 'center', baseline: 'middle' });
      });
   }

   function drawPage(doc, rcd, page, options, images) {
      doc.setTextColor(120, 120, 120);
      setFont(doc, 6);
      if (page.strips.length) {
         doc.text('Etiketten · ' + options.moduleWidth + ' × ' + options.height + ' mm per module, tussenruimte ' + options.gap +
            ' mm · print op 100% (niet aanpassen aan pagina) · knip de stroken uit en knip bij de grijze streepjes', MARGIN, 9);
      }
      if (page.cards.length) {
         doc.text('Waarschuwingen · knip langs de rode rand', MARGIN, page.cardHeading + 2.2, { baseline: 'middle' });
      }
      page.cards.forEach(function (card) { drawCard(doc, card, images && images[card.index]); });
      page.strips.forEach(function (strip) {
         doc.setTextColor(120, 120, 120);
         setFont(doc, 6);
         doc.text(strip.caption, MARGIN, strip.y + 2.2, { baseline: 'middle' });
         doc.setDrawColor.apply(doc, MARK_COLOR);
         doc.setLineWidth(0.2);
         strip.marks.forEach(function (x) {
            doc.line(x, strip.labelTop - MARK_LENGTH, x, strip.labelTop - 0.5);
            doc.line(x, strip.labelTop + options.height + 0.5, x, strip.labelTop + options.height + MARK_LENGTH);
         });
         strip.cells.forEach(function (cell) {
            if (cell.item) drawLabel(doc, rcd, cell.item, cell.x, strip.labelTop, cell.width - options.gap, options.height);
         });
      });
   }

   // Returns null when jsPDF is unavailable or there is nothing to label. images are warning icons (canvases) indexed
   // like the warning definitions; a missing one is replaced by the badge text.
   function build(boxes, options, images) {
      if (!window.jspdf || !window.jspdf.jsPDF) return null;
      const pages = plan(boxes, options);
      if (!pages.length) return null;
      const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
      doc.viewerPreferences({ PrintScaling: 'None', Duplex: 'Simplex' });
      const rcd = window.GroepenkaartRcd;
      pages.forEach(function (page, index) {
         if (index > 0) doc.addPage();
         drawPage(doc, rcd, page, options, images);
      });
      return doc;
   }

   function download(boxes, options, images) {
      const doc = build(boxes, options, images);
      if (!doc) return false;
      doc.save('groepenkaart-etiketten.pdf');
      return true;
   }

   window.GroepenkaartLabels = { limits: limits, plan: plan, download: download };
})();
