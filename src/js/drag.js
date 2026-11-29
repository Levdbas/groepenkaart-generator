(function () {
   'use strict';

   // Pointer-based dragging of the modules in the visual boxes. The DOM is only touched for the ghost, the preview and
   // the glow; the app decides what is allowed and applies the drop.
   //
   // attach(root, {info, target, drop}):
   //   info(id)                        -> {width} of the module, or null when it cannot be dragged
   //   target(id, boxId, rail, slot)   -> {rail, slot, fits} where the module would land
   //   drop(id, boxId, rail, slot)     called for a drop on a free place

   const THRESHOLD = 6;

   function attach(root, options) {
      let drag = null;

      function clearTarget() {
         if (!drag) return;
         if (drag.preview) drag.preview.remove();
         if (drag.card) drag.card.classList.remove('is-drop-valid', 'is-drop-invalid');
         drag.preview = null;
         drag.card = null;
         drag.target = null;
      }

      function finish() {
         if (!drag) return;
         clearTarget();
         if (drag.ghost) drag.ghost.remove();
         drag.source.classList.remove('is-drag-source');
         document.body.classList.remove('is-dragging');
         document.removeEventListener('pointermove', onMove);
         document.removeEventListener('pointerup', onUp);
         document.removeEventListener('pointercancel', onCancel);
         document.removeEventListener('keydown', onKey);
         drag = null;
      }

      // A drag ends in a click on the module; that click must not select or open it.
      function swallowClick() {
         function block(event) {
            event.stopPropagation();
            event.preventDefault();
         }
         document.addEventListener('click', block, true);
         setTimeout(function () { document.removeEventListener('click', block, true); }, 0);
      }

      // The rail under y: the one containing it, else the nearest.
      function railAt(panel, y) {
         let best = null;
         let bestDistance = Infinity;
         panel.querySelectorAll('.din-rail-slots').forEach(function (slots, index) {
            const rect = slots.getBoundingClientRect();
            const distance = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
            if (distance < bestDistance) {
               bestDistance = distance;
               best = { slots: slots, rail: index + 1, rect: rect };
            }
         });
         return best;
      }

      function slotAt(rail, left) {
         const style = getComputedStyle(rail.slots);
         const padLeft = parseFloat(style.paddingLeft) || 0;
         const padRight = parseFloat(style.paddingRight) || 0;
         const gap = parseFloat(style.columnGap) || 0;
         const count = parseInt(rail.slots.closest('.panel').style.getPropertyValue('--rail-width'), 10);
         const pitch = (rail.rect.width - padLeft - padRight + gap) / count;
         return Math.round((left - rail.rect.left - padLeft) / pitch) + 1;
      }

      function updateTarget(x, y) {
         const under = document.elementFromPoint(x, y);
         const panel = under && under.closest('.panel');
         const card = panel && panel.closest('.box');
         const rail = panel && railAt(panel, y);
         if (!rail || !card) {
            clearTarget();
            return;
         }
         const target = options.target(drag.id, card.getAttribute('data-id'), rail.rail, slotAt(rail, x - drag.offsetX));
         if (drag.card !== card) {
            if (drag.card) drag.card.classList.remove('is-drop-valid', 'is-drop-invalid');
            drag.card = card;
         }
         card.classList.toggle('is-drop-valid', target.fits);
         card.classList.toggle('is-drop-invalid', !target.fits);
         if (!drag.preview) {
            drag.preview = document.createElement('div');
            drag.preview.setAttribute('aria-hidden', 'true');
         }
         const count = parseInt(panel.style.getPropertyValue('--rail-width'), 10);
         const span = Math.max(1, Math.min(drag.width, count - target.slot + 1));
         drag.preview.className = 'din-drop-preview ' + (target.fits ? 'is-valid' : 'is-invalid');
         drag.preview.style.gridColumn = target.slot + ' / span ' + span;
         if (drag.preview.parentNode !== rail.slots) rail.slots.appendChild(drag.preview);
         drag.target = { boxId: card.getAttribute('data-id'), rail: target.rail, slot: target.slot, fits: target.fits };
      }

      function activate() {
         const rect = drag.source.getBoundingClientRect();
         drag.offsetX = drag.startX - rect.left;
         drag.offsetY = drag.startY - rect.top;
         drag.ghost = drag.source.cloneNode(true);
         drag.ghost.removeAttribute('data-module-id');
         drag.ghost.removeAttribute('title');
         drag.ghost.className = drag.source.className + ' din-drag-ghost';
         drag.ghost.style.width = rect.width + 'px';
         drag.ghost.style.height = rect.height + 'px';
         drag.ghost.style.gridColumn = 'auto';
         drag.ghost.setAttribute('aria-hidden', 'true');
         drag.ghost.tabIndex = -1;
         document.body.appendChild(drag.ghost);
         drag.source.classList.add('is-drag-source');
         document.body.classList.add('is-dragging');
         drag.active = true;
      }

      function onMove(event) {
         if (!drag || event.pointerId !== drag.pointerId) return;
         if (!drag.active) {
            if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < THRESHOLD) return;
            activate();
         }
         event.preventDefault();
         drag.ghost.style.left = event.clientX - drag.offsetX + 'px';
         drag.ghost.style.top = event.clientY - drag.offsetY + 'px';
         updateTarget(event.clientX, event.clientY);
      }

      function onUp(event) {
         if (!drag || event.pointerId !== drag.pointerId) return;
         const done = drag.active && drag.target && drag.target.fits ? { id: drag.id, target: drag.target } : null;
         if (drag.active) swallowClick();
         finish();
         if (done) options.drop(done.id, done.target.boxId, done.target.rail, done.target.slot);
      }

      function onCancel(event) {
         if (drag && event.pointerId === drag.pointerId) finish();
      }

      function onKey(event) {
         if (event.key !== 'Escape' || !drag.active) return;
         swallowClick();
         finish();
      }

      root.addEventListener('pointerdown', function (event) {
         if (drag || event.button !== 0) return;
         const source = event.target.closest('.din-module');
         if (!source || !root.contains(source)) return;
         // A finger must scroll the panel, so on touch only the selected module is dragged.
         if (event.pointerType === 'touch' && !source.classList.contains('is-selected')) return;
         const id = source.getAttribute('data-module-id');
         const info = options.info(id);
         if (!info) return;
         drag = {
            pointerId: event.pointerId, source: source, id: id, width: info.width,
            startX: event.clientX, startY: event.clientY, active: false,
            ghost: null, preview: null, card: null, target: null, offsetX: 0, offsetY: 0
         };
         document.addEventListener('pointermove', onMove);
         document.addEventListener('pointerup', onUp);
         document.addEventListener('pointercancel', onCancel);
         document.addEventListener('keydown', onKey);
      });

      // The browser's own image drag would take over from the pointer events.
      root.addEventListener('dragstart', function (event) {
         if (event.target.closest && event.target.closest('.din-module')) event.preventDefault();
      });
   }

   window.GroepenkaartDrag = { attach: attach };
})();
