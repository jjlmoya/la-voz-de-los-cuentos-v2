import L from 'leaflet';
import { gateState } from '@cuentos/maps/gates';
import { progress } from '../lib/progress.ts';
import { readerInventory, markInventoryItem } from '../lib/reader-inventory';
import { dress, outfit } from './cork';
import { discoveries, recordDiscovery } from '../lib/world-progress';
import 'leaflet/dist/leaflet.css';
import { parseMapRegistry, toMapPoint, discoveryMask, mapMarkerAnchor } from '@cuentos/maps/model';

type StoryLink = { href: string; title?: string; image?: { src: string; alt: string } };
type Spot = { id: string; place: string; label: string; position: [number, number]; cutNorth?:boolean; icon?: {src:string;alt:string}; polygon?: [number, number][]; target?: { kind: 'map'; id: string } | ({ kind: 'story' } & StoryLink) | { kind: 'stories'; stories: StoryLink[] } };
type MapView = { id: string; title: string; artworkVersion: number; image: { src: string; width: number; height: number; alt: string }; spots: Spot[]; fog?:{src:string;opacity:number;revealRadius:number;feather:number}; equator?: number };
type AtlasController = { current: () => MapView; destroy: () => void };
declare global { interface HTMLElement { atlasController?: AtlasController } }

function mount(root: HTMLElement) {
  if (root.atlasController) return;
  const world = document.querySelector<HTMLElement>('[data-world-id]')?.dataset.worldId;
  if (world) recordDiscovery('worlds',world);
  const config = JSON.parse(root.querySelector('[data-atlas-config]')!.textContent!);
  const registry = parseMapRegistry(config.maps) as Map<string, MapView>;
  const canvas = root.querySelector<HTMLElement>('[data-atlas-canvas]')!;
  const back = root.querySelector<HTMLButtonElement>('[data-atlas-back]')!;
  const status = root.querySelector<HTMLElement>('[data-atlas-status]')!;
  const error = root.querySelector<HTMLElement>('[data-atlas-error]')!;
  const title = root.querySelector<HTMLElement>('[data-atlas-title]')!;
  const destinations = root.querySelector<HTMLElement>('[data-atlas-destinations]')!;
  const storyPicker = root.querySelector<HTMLElement>('[data-atlas-story-picker]')!;
  const closePickerButton = storyPicker.querySelector<HTMLButtonElement>('[data-atlas-story-close]')!;
  let pickerTrigger: HTMLElement | null = null;
  let pickerPopup: L.Popup | null = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compactLayout = matchMedia('(max-width: 760px), (orientation: portrait)');
  const map = L.map(canvas, { crs: L.CRS.Simple, minZoom: -8, maxZoom: 1, zoomControl: false, zoomSnap: 0, attributionControl: true, preferCanvas: true, zoomAnimation: !reduced, fadeAnimation: !reduced, inertia: !reduced, maxBoundsViscosity: 1 });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com/" lang="en">Leaflet</a>');
  const layers = L.layerGroup().addTo(map);
  const stack: { id: string; center: L.LatLng; zoom: number }[] = [];
  let current = registry.get(config.root)!;
  let bounds: L.LatLngBounds;
  let image: L.ImageOverlay;
  let activeMarkers: L.Marker[] = [];
  const point = (p: [number, number]) => L.latLng(toMapPoint(p, current.image.width, current.image.height) as [number, number]);

  function alignMarkerLabels() {
    const edge = canvas.getBoundingClientRect();
    const markers = activeMarkers.flatMap(marker => {
      const element = marker.getElement();
      const label = element?.querySelector<HTMLElement>('.atlas-label');
      const hit = element?.querySelector<HTMLElement>('.atlas-place-hit');
      if (!element || !label || !hit) return [];
      const highlighted = element.hasAttribute('data-pointed') || element.matches(':focus-visible');
      const art = hit.querySelector<HTMLElement>('.atlas-place-art-frame') ?? hit;
      return [{ element, label, hit, highlighted, art: art.getBoundingClientRect() }];
    }).sort((a, b) => Number(b.highlighted) - Number(a.highlighted));
    const placed: DOMRect[] = [];
    const overlaps = (a: DOMRect, b: DOMRect) =>
      a.left < b.right + 3 && a.right + 3 > b.left && a.top < b.bottom + 3 && a.bottom + 3 > b.top;
    for (const { element, label, hit, highlighted } of markers) {
      element.removeAttribute('data-label-hidden');
      label.style.translate = '';
      label.style.top = '';
      const hitRect = hit.getBoundingClientRect();
      if (hitRect.right < edge.left || hitRect.left > edge.right || hitRect.bottom < edge.top || hitRect.top > edge.bottom) {
        element.setAttribute('data-label-hidden', '');
        continue;
      }
      let rect = label.getBoundingClientRect();
      const dx = Math.max(edge.left + 8 - rect.left, Math.min(0, edge.right - 8 - rect.right));
      label.style.translate = `${Math.round(dx)}px 0`;
      rect = label.getBoundingClientRect();
      const fits = (candidate: DOMRect) =>
        candidate.top >= edge.top + 8 && candidate.bottom <= edge.bottom - 8 &&
        !placed.some(other => overlaps(candidate, other)) &&
        !markers.some(other => other.element !== element && overlaps(candidate, other.art));
      if (!fits(rect)) {
        label.style.top = `${hitRect.top - element.getBoundingClientRect().top - rect.height - 5}px`;
        rect = label.getBoundingClientRect();
      }
      if (fits(rect) || highlighted) {
        placed.push(rect);
      } else {
        element.setAttribute('data-label-hidden', '');
      }
    }
  }

  function scaleMarkers(zoom: number) {
    if (!bounds) return;
    canvas.style.setProperty('--atlas-city-scale', String(map.getZoomScale(zoom, overviewZoom())));
    alignMarkerLabels();
  }

  map.on('moveend', alignMarkerLabels);
  map.on('resize', () => scaleMarkers(map.getZoom()));
  map.on('zoom', () => scaleMarkers(map.getZoom()));
  map.on('zoomanim', event => scaleMarkers(event.zoom));

  let wheelPan = L.point(0, 0);
  let wheelFrame = 0;
  function panWithWheel(event: WheelEvent) {
    // Keep Leaflet's zoom gesture for a trackpad pinch or Ctrl + wheel.
    if (event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.stopPropagation();
    const factor = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? canvas.clientHeight : 1;
    wheelPan = wheelPan.add(L.point(event.deltaX * factor, event.deltaY * factor));
    if (!wheelFrame) wheelFrame = requestAnimationFrame(() => {
      map.panBy(wheelPan, { animate: false });
      wheelPan = L.point(0, 0);
      wheelFrame = 0;
    });
  }
  canvas.addEventListener('wheel', panWithWheel, { capture: true, passive: false });

  function eligibility(spot:Spot) {
    const gate = config.gates.find((rule:{map:string;place:string}) => rule.map === current.id && rule.place === spot.place);
    if (!gate) return {available:true,consume:[]};
    return gateState(gate,readerInventory().list(),(key:string) => {
      try { return JSON.parse(progress.getItem(key) ?? 'null'); } catch { return null; }
    },discoveries('places'));
  }

  function activate(spot: Spot, trigger?: HTMLElement) {
    const result = eligibility(spot);
    if (!result.available) return;
    for (const id of result.consume) markInventoryItem(id,'delivered',current.id);
    recordDiscovery('places', spot.place);
    const target = spot.target;
    if (target?.kind === 'map') {
      if (target.id === current.id || stack.some(entry => entry.id === target.id)) return;
      stack.push({ id: current.id, center: map.getCenter(), zoom: map.getZoom() });
      show(target.id);
      back.focus();
    } else if (target?.kind === 'stories') {
      openStoryPicker(spot, target.stories, trigger);
    } else if (target) {
      closeStoryPicker();
      openStory(spot, target);
    }
  }

  function closeStoryPicker(restoreFocus = false) {
    const popup = pickerPopup;
    const trigger = pickerTrigger;
    pickerPopup = null;
    pickerTrigger = null;
    if (popup && map.hasLayer(popup)) map.closePopup(popup);
    storyPicker.hidden = true;
    if (storyPicker.parentElement !== root) root.append(storyPicker);
    if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true });
  }
  closePickerButton.addEventListener('click', () => closeStoryPicker(true));
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && pickerPopup) {
      event.preventDefault();
      event.stopPropagation();
      closeStoryPicker(true);
    }
  });
  map.on('popupclose', event => {
    if (event.popup === pickerPopup) closeStoryPicker();
  });

  function openStoryPicker(spot: Spot, stories: StoryLink[], trigger?: HTMLElement) {
    closeStoryPicker();
    map.closePopup();
    pickerTrigger = trigger ?? null;
    storyPicker.querySelector('h2')!.textContent = spot.label;
    const list = storyPicker.querySelector('ul')!;
    list.replaceChildren();
    for (const story of stories) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = story.href;
      if (story.image) {
        const cover = document.createElement('img');
        cover.src = story.image.src;
        cover.alt = '';
        link.append(cover);
      }
      link.append(story.title ?? 'Abrir el cuento');
      row.append(link);
      list.append(row);
    }
    const viewport = canvas.getBoundingClientRect();
    const width = Math.min(310, Math.max(100, Math.floor(viewport.width - 32)));
    const heading = root.querySelector<HTMLElement>('.atlas-heading h1')!;
    const headerBottom = Math.max(
      heading.getBoundingClientRect().bottom,
      back.hidden ? viewport.top : back.getBoundingClientRect().bottom,
    );
    const topPadding = Math.max(16, headerBottom - viewport.top + 12);
    const camera = root.querySelector<HTMLElement>('.atlas-camera')!.getBoundingClientRect();
    const location = point(spot.position);
    const position = map.latLngToContainerPoint(location);
    const cameraInColumn = viewport.left + position.x + width / 2 > camera.left - 8 &&
      viewport.left + position.x - width / 2 < camera.right + 8;
    const cameraPadding = cameraInColumn ? Math.max(16, viewport.bottom - camera.top + 8) : 16;
    const markerPadding = compactLayout.matches ? 50 : 64;
    const bottomPadding = viewport.height - topPadding - cameraPadding - markerPadding >= 160 ? cameraPadding : 16;
    const listHeight = Math.max(52, Math.min(280, viewport.height - topPadding - bottomPadding - markerPadding - 90));
    storyPicker.style.width = `${width}px`;
    list.style.maxHeight = `${listHeight}px`;
    const marker = activeMarkers.find(candidate => candidate.getLatLng().equals(location));
    const markerElement = marker?.getElement();
    const art = markerElement?.querySelector<HTMLElement>('.atlas-place-art-frame') ??
      markerElement?.querySelector<HTMLElement>('.atlas-place-hit');
    const name = markerElement?.querySelector<HTMLElement>('.atlas-label');
    const anchorY = viewport.top + position.y;
    const artTop = art ? art.getBoundingClientRect().top - anchorY : 0;
    const placeBottom = Math.max(0, (name?.getBoundingClientRect().bottom ?? anchorY) - anchorY);
    storyPicker.hidden = false;
    const panelHeight = storyPicker.getBoundingClientRect().height;
    const spaceAbove = position.y + artTop - topPadding;
    const spaceBelow = viewport.height - bottomPadding - position.y - placeBottom;
    const below = spaceAbove < panelHeight + 24 && spaceBelow > spaceAbove;
    const tipHeight = 20;
    pickerPopup = L.popup({
      className: 'atlas-stories-popup' + (below ? ' atlas-stories-popup--below' : ''),
      minWidth: width,
      maxWidth: width,
      closeButton: false,
      offset: L.point(0, below ? placeBottom + panelHeight + tipHeight * 2 : Math.min(0, artTop) - 6),
      autoPanPaddingTopLeft: L.point(16, topPadding),
      autoPanPaddingBottomRight: L.point(16, bottomPadding),
    }).setLatLng(location).setContent(storyPicker);
    pickerPopup.openOn(map);
    list.scrollTop = 0;
    list.querySelector('a')?.focus({ preventScroll: true });
  }

  function openStory(spot: Spot, target: StoryLink) {
    const card = document.createElement('article');
    card.className = 'atlas-story-card';
    if (target.image) {
      const cover = document.createElement('img');
      cover.src = target.image.src;
      cover.alt = target.image.alt;
      card.append(cover);
    }
    const place = document.createElement('p');
    place.className = 'atlas-card-place';
    place.textContent = spot.label;
    const heading = document.createElement('h2');
    heading.textContent = target.title ?? 'Aquí hay una historia';
    const link = document.createElement('a');
    link.href = target.href;
    link.textContent = 'Abrir el cuento';
    card.append(place, heading, link);
    const popup = L.popup({
      className: 'atlas-story-popup', maxWidth: 290, minWidth: 230,
      closeButton: true, autoPanPadding: L.point(30, 80),
    }).setLatLng(point(spot.position)).setContent(card).openOn(map);
    const close = popup.getElement()?.querySelector<HTMLAnchorElement>('.leaflet-popup-close-button');
    close?.setAttribute('aria-label', 'Cerrar historias del lugar');
    close?.setAttribute('title', 'Cerrar historias del lugar');
    card.querySelector('a')?.focus({ preventScroll: true });
  }

  function overviewZoom() {
    const size = map.getSize();
    return map.getScaleZoom(Math.max(size.x / current.image.width, size.y / current.image.height), 0);
  }
  function minimumZoom() { return overviewZoom() - .5; }
  function cameraBounds(zoom: number) {
    // Let a place at the edge of the artwork move to the middle of the screen.
    const margin = map.getSize().divideBy(2);
    return L.latLngBounds(
      map.unproject(map.project(bounds.getNorthWest(), zoom).subtract(margin), zoom),
      map.unproject(map.project(bounds.getSouthEast(), zoom).add(margin), zoom),
    );
  }
  function topMarkerInset() {
    const top = title.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top;
    return top + (compactLayout.matches ? 72 : 98);
  }
  map.on('zoomend', () => { if (bounds) map.setMaxBounds(cameraBounds(map.getZoom())); });
  function constrainCamera() {
    const minimum = minimumZoom();
    map.setMaxZoom(Math.max(1, overviewZoom() + 1));
    map.setMinZoom(minimum);
    if (map.getZoom() < minimum) map.setZoom(minimum, { animate: false });
    const limits = cameraBounds(map.getZoom());
    map.setMaxBounds(limits);
    map.panInsideBounds(limits, { animate: false });
  }
  function fit() {
    map.stop();
    const zoom = overviewZoom();
    const center = bounds.getCenter();
    const spots = current.spots.filter(spot => eligibility(spot).available);
    const size = map.getSize();
    const origin = map.project(center, zoom);
    const half = size.divideBy(2);
    const paddingX = Math.min(100, size.x / 4);
    const paddingTop = topMarkerInset();
    const paddingBottom = Math.min(125, size.y / 4);
    let focus = center;
    if (spots.length) {
      const positions = L.bounds(spots.map(spot => map.project(point(spot.position), zoom)));
      const usableCenter = (paddingTop + size.y - paddingBottom) / 2;
      if (compactLayout.matches) {
        focus = map.unproject(positions.getCenter().add(L.point(0, half.y - usableCenter)), zoom);
      } else {
        const x = positions.min.x < origin.x - half.x + paddingX || positions.max.x > origin.x + half.x - paddingX
          ? positions.getCenter().x : origin.x;
        const topLimit = positions.min.y + half.y - paddingTop;
        const bottomLimit = positions.max.y - half.y + paddingBottom;
        const y = bottomLimit > topLimit
          ? positions.getCenter().y + half.y - usableCenter
          : Math.max(bottomLimit, Math.min(topLimit, origin.y));
        focus = map.unproject(L.point(x, y), zoom);
      }
    }
    map.setMaxBounds(cameraBounds(zoom));
    map.setView(focus, zoom, { animate: false });
    constrainCamera();
  }

  function show(id: string, camera?: { center: L.LatLng; zoom: number }) {
    closeStoryPicker();
    current = registry.get(id)!;
    layers.clearLayers();
    destinations.replaceChildren();
    bounds = L.latLngBounds([0, 0], [current.image.height, current.image.width]);
    map.setMinZoom(-8);
    map.setMaxBounds(bounds);
    const underlay = root.querySelector<HTMLImageElement>('[data-atlas-underlay]');
    if (underlay) underlay.src = current.image.src;
    root.removeAttribute('data-art-loaded');
    error.hidden = true;
    image = L.imageOverlay(current.image.src, bounds, { alt: current.image.alt });
    image.on('load', () => root.setAttribute('data-art-loaded', ''));
    image.on('error', () => { error.hidden = false; });
    layers.addLayer(image);
    if (current.fog) {
      const atmosphere = current.fog;
      const fog = L.imageOverlay(atmosphere.src,bounds,{className:'atlas-fog',opacity:atmosphere.opacity,interactive:false});
      const prepareFog = () => {
        const element = fog.getElement();
        if (!element) return;
        const mask = discoveryMask(current.spots,current.image.width,current.image.height,atmosphere.revealRadius,atmosphere.feather);
        if (mask) {
          element.style.maskImage = mask;
          element.style.maskComposite = 'intersect';
          element.style.setProperty('-webkit-mask-image',mask);
          element.style.setProperty('-webkit-mask-composite','source-in');
        }
        element.style.setProperty('--fog-opacity',String(atmosphere.opacity));
      };
      fog.on('add',prepareFog);
      layers.addLayer(fog);
      prepareFog();
    }
    title.textContent = current.title;
    back.hidden = stack.length === 0;
    activeMarkers = [];
    if (current.equator !== undefined) {
      const equator = [point([0, current.equator]), point([1, current.equator])];
      layers.addLayer(L.polyline(equator, { color: '#996a32', weight: 5, interactive: false, opacity: .3 }));
      layers.addLayer(L.polyline(equator, { color: '#ebc47d', weight: 2.25, interactive: false, opacity: 1 }));
      layers.addLayer(L.polyline(equator, { color: '#fff4cb', weight: .65, interactive: false, opacity: .9 }));
    }
    current.spots.forEach(spot => {
      if (!eligibility(spot).available) return;
      const label = document.createElement('span');
      label.className = 'atlas-place' + (spot.cutNorth ? ' atlas-place-cut-north' : '') + (spot.icon ? '' : ' atlas-place-pin');
      const hit = document.createElement('span');
      hit.className = 'atlas-place-hit';
      if (spot.icon) {
        const drawing = document.createElement('img');
        drawing.src = spot.icon.src;
        drawing.alt = '';
        drawing.className = 'atlas-place-art';
        const frame = document.createElement('span');
        frame.className = 'atlas-place-art-frame';
        frame.append(drawing);
        hit.append(frame);
      }
      label.append(hit);
      const name = document.createElement('span');
      name.className = 'atlas-label';
      name.textContent = spot.label;
      name.setAttribute('aria-hidden', 'true');
      label.append(name);
      const visited = discoveries('places');
      const latest = [...visited].reverse().find(place => current.spots.some(candidate => candidate.place === place));
      if (spot.place === latest || (!latest && spot === current.spots[0])) {
        const avatar = document.querySelector<HTMLTemplateElement>('#traveler')?.content.querySelector('svg')?.cloneNode(true) as SVGElement;
        if (avatar) {
          dress(avatar,outfit());
          avatar.classList.add('atlas-traveler');
          label.append(avatar);
        }
      }
      const marker = L.marker(point(spot.position), { alt: spot.label, keyboard: true, icon: L.divIcon({ className: 'atlas-marker', html: label, iconSize: [160, 120], iconAnchor: mapMarkerAnchor(spot) }) });
      marker.on('click', () => activate(spot, marker.getElement()));
      marker.on('add', () => {
        const element = marker.getElement();
        element?.setAttribute('aria-label', spot.label);
        element?.addEventListener('pointerenter', event => {
          if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
            element?.setAttribute('data-pointed', '');
            requestAnimationFrame(alignMarkerLabels);
          }
        });
        element?.addEventListener('pointerleave', () => {
          element?.removeAttribute('data-pointed');
          requestAnimationFrame(alignMarkerLabels);
        });
        element?.addEventListener('focus', () => {
          if (element.matches(':focus-visible')) map.panInside(marker.getLatLng(), {
            paddingTopLeft: L.point(60, topMarkerInset()),
            paddingBottomRight: L.point(60, 108),
            animate: false,
          });
          requestAnimationFrame(alignMarkerLabels);
        });
        element?.addEventListener('blur', () => requestAnimationFrame(alignMarkerLabels));
        if (spot.target?.kind === 'stories') element?.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          event.stopPropagation();
          if (!event.repeat) activate(spot, element);
        });
      });
      layers.addLayer(marker);
      activeMarkers.push(marker);
      if (spot.polygon) {
        const polygon = L.polygon(spot.polygon.map(point), { weight: 0, fillOpacity: 0, interactive: true });
        polygon.on('click', () => activate(spot));
        layers.addLayer(polygon);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = spot.label;
      button.addEventListener('click', () => activate(spot, button));
      destinations.append(button);
    });
    if (camera) { map.setView(camera.center, Math.max(camera.zoom, minimumZoom()), { animate: false }); constrainCamera(); }
    else fit();
    scaleMarkers(map.getZoom());
    status.textContent = current.title;
    root.dispatchEvent(new CustomEvent('atlas:change', { detail: current }));
  }
  root.querySelector('[data-atlas-in]')!.addEventListener('click', () => map.zoomIn(.5));
  root.querySelector('[data-atlas-out]')!.addEventListener('click', () => map.zoomOut(.5));
  root.querySelector('[data-atlas-home]')!.addEventListener('click', fit);
  root.querySelector('[data-atlas-retry]')!.addEventListener('click', () => show(current.id));
  back.addEventListener('click', () => { const parent = stack.pop(); if (parent) show(parent.id, parent); });
  let wasCompact = compactLayout.matches;
  const resize = new ResizeObserver(() => {
    map.invalidateSize({ animate: false });
    const isCompact = compactLayout.matches;
    if (isCompact !== wasCompact) { wasCompact = isCompact; if (bounds) fit(); }
    else if (bounds) constrainCamera();
  });
  resize.observe(canvas);
  root.atlasController = {
    current: () => structuredClone(current),
    destroy: () => {
      closeStoryPicker();
      cancelAnimationFrame(wheelFrame);
      canvas.removeEventListener('wheel', panWithWheel, true);
      resize.disconnect();
      map.remove();
      delete root.atlasController;
    },
  };
  show(config.root);
  void document.fonts.ready.then(() => {
    if (root.atlasController) alignMarkerLabels();
  });
  root.dispatchEvent(new CustomEvent('atlas:ready', { bubbles: true }));
}

document.querySelectorAll<HTMLElement>('[data-map-explorer]').forEach(mount);
document.addEventListener('astro:before-swap', () => document.querySelectorAll<HTMLElement>('[data-map-explorer]').forEach(root => root.atlasController?.destroy()));
