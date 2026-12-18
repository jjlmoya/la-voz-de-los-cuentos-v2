import L from 'leaflet';
import { gateState } from '@cuentos/maps/gates';
import { progress } from '../lib/progress.ts';
import { readerInventory, markInventoryItem } from '../lib/reader-inventory';
import { dress, outfit } from './cork';
import { discoveries, recordDiscovery } from '../lib/world-progress';
import 'leaflet/dist/leaflet.css';
import { parseMapRegistry, toMapPoint, discoveryMask, mapMarkerAnchor } from '@cuentos/maps/model';

type Spot = { id: string; place: string; label: string; position: [number, number]; cutNorth?:boolean; icon?: {src:string;alt:string}; polygon?: [number, number][]; target?: { kind: 'map'; id: string } | { kind: 'story'; href: string; title?:string;image?:{src:string;alt:string} } };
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
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileLayout = matchMedia('(max-width: 600px), (orientation: portrait)');
  const map = L.map(canvas, { crs: L.CRS.Simple, minZoom: -8, maxZoom: 1, zoomControl: false, zoomSnap: 0, attributionControl: true, preferCanvas: true, zoomAnimation: !reduced, fadeAnimation: !reduced, maxBoundsViscosity: 1 });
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
    activeMarkers.forEach(marker => {
      const label = marker.getElement()?.querySelector<HTMLElement>('.atlas-label');
      if (!label) return;
      label.style.transform = '';
      const rect = label.getBoundingClientRect();
      const left = edge.left + 8 - rect.left;
      const right = edge.right - 8 - rect.right;
      const offset = left > 0 ? left : right < 0 ? right : 0;
      label.style.transform = offset ? `translateX(${Math.round(offset)}px)` : '';
    });
  }
  map.on('moveend zoomend resize', alignMarkerLabels);

  function eligibility(spot:Spot) {
    const gate = config.gates.find((rule:{map:string;place:string}) => rule.map === current.id && rule.place === spot.place);
    if (!gate) return {available:true,consume:[]};
    return gateState(gate,readerInventory().list(),(key:string) => {
      try { return JSON.parse(progress.getItem(key) ?? 'null'); } catch { return null; }
    },discoveries('places'));
  }

  function activate(spot: Spot) {
    const result = eligibility(spot);
    if (!result.available) return;
    for (const id of result.consume) markInventoryItem(id,'delivered',current.id);
    recordDiscovery('places', spot.place);
    if (spot.target?.kind === 'map') {
      if (spot.target.id === current.id || stack.some(entry => entry.id === spot.target!.id)) return;
      stack.push({ id: current.id, center: map.getCenter(), zoom: map.getZoom() });
      show(spot.target.id);
      back.focus();
    } else if (spot.target?.kind === 'story') {
      const card = document.createElement('article');
      card.className = 'atlas-story-card';
      if (spot.target.image) {
        const cover = document.createElement('img');cover.src=spot.target.image.src;cover.alt=spot.target.image.alt;card.append(cover);
      }
      const place = document.createElement('p');place.className='atlas-card-place';place.textContent=spot.label;card.append(place);
      const heading = document.createElement('h2');heading.textContent=spot.target.title ?? 'Aquí hay una historia';card.append(heading);
      const link = document.createElement('a');link.href=spot.target.href;link.textContent='Abrir el cuento';card.append(link);
      const popup = L.popup({className:'atlas-story-popup',maxWidth:290,minWidth:230,closeButton:true,autoPanPadding:L.point(30,80)}).setLatLng(point(spot.position)).setContent(card);
      popup.openOn(map);
      const close = popup.getElement()?.querySelector<HTMLAnchorElement>('.leaflet-popup-close-button');
      close?.setAttribute('aria-label','Cerrar cuento');
      close?.setAttribute('title','Cerrar cuento');
      link.focus();
    }
  }

  function minimumZoom() { return map.getBoundsZoom(bounds, true); }
  function constrainCamera() {
    const minimum = minimumZoom();
    map.setMaxZoom(Math.max(1, minimum + 1));
    map.setMinZoom(minimum);
    if (map.getZoom() < minimum) map.setZoom(minimum, { animate: false });
    map.panInsideBounds(bounds, { animate: false });
  }
  function fit() {
    const zoom = minimumZoom();
    const center = bounds.getCenter();
    const spots = current.spots.filter(spot => eligibility(spot).available);
    const size = map.getSize();
    const origin = map.project(center, zoom);
    const half = size.divideBy(2);
    const paddingX = Math.min(100, size.x / 4);
    const paddingTop = Math.min(130, size.y / 4);
    const paddingBottom = Math.min(125, size.y / 4);
    const allVisible = spots.every(spot => {
      const pixel = map.project(point(spot.position), zoom).subtract(origin).add(half);
      return pixel.x >= paddingX && pixel.x <= size.x - paddingX &&
        pixel.y >= paddingTop && pixel.y <= size.y - paddingBottom;
    });
    const focus = spots.length && (mobileLayout.matches || !allVisible)
      ? L.latLngBounds(spots.map(spot => point(spot.position))).getCenter()
      : center;
    map.setView(focus, zoom, { animate: false });
    constrainCamera();
  }

  function show(id: string, camera?: { center: L.LatLng; zoom: number }) {
    current = registry.get(id)!;
    layers.clearLayers();
    destinations.replaceChildren();
    bounds = L.latLngBounds([0, 0], [current.image.height, current.image.width]);
    map.setMinZoom(-8);
    map.setMaxBounds(bounds);
    const underlay = root.querySelector<HTMLImageElement>('[data-atlas-underlay]');
    if (underlay) underlay.src = current.image.src;
    error.hidden = true;
    image = L.imageOverlay(current.image.src, bounds, { alt: current.image.alt });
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
      label.className = 'atlas-place' + (spot.cutNorth ? ' atlas-place-cut-north' : '');
      if (spot.icon) {
        const drawing = document.createElement('img');drawing.src=spot.icon.src;drawing.alt='';drawing.className='atlas-place-art';const frame=document.createElement('span');frame.className='atlas-place-art-frame';frame.append(drawing);label.append(frame);
      }
      const name=document.createElement('span');name.className='atlas-label';name.textContent=spot.label;label.append(name);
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
      const marker = L.marker(point(spot.position), { title: spot.label, alt: spot.label, keyboard: true, icon: L.divIcon({ className: 'atlas-marker', html: label, iconSize: [160, 120], iconAnchor: mapMarkerAnchor(spot) }) });
      marker.on('click', () => activate(spot));
      marker.on('add', () => marker.getElement()?.setAttribute('aria-label', spot.label));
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
      button.addEventListener('click', () => activate(spot));
      destinations.append(button);
    });
    if (camera) { map.setView(camera.center, Math.max(camera.zoom, minimumZoom()), { animate: false }); constrainCamera(); }
    else fit();
    alignMarkerLabels();
    status.textContent = current.title;
    root.dispatchEvent(new CustomEvent('atlas:change', { detail: current }));
  }
  root.querySelector('[data-atlas-in]')!.addEventListener('click', () => map.zoomIn(.5));
  root.querySelector('[data-atlas-out]')!.addEventListener('click', () => map.zoomOut(.5));
  root.querySelector('[data-atlas-home]')!.addEventListener('click', fit);
  root.querySelector('[data-atlas-retry]')!.addEventListener('click', () => show(current.id));
  back.addEventListener('click', () => { const parent = stack.pop(); if (parent) show(parent.id, parent); });
  let wasMobile = mobileLayout.matches;
  const resize = new ResizeObserver(() => {
    map.invalidateSize({ animate: false });
    const isMobile = mobileLayout.matches;
    if (isMobile !== wasMobile) { wasMobile = isMobile; if (bounds) fit(); }
    else if (bounds) constrainCamera();
  });
  resize.observe(canvas);
  root.atlasController = {
    current: () => structuredClone(current),
    destroy: () => { resize.disconnect(); map.remove(); delete root.atlasController; },
  };
  show(config.root);
  root.dispatchEvent(new CustomEvent('atlas:ready', { bubbles: true }));
}

document.querySelectorAll<HTMLElement>('[data-map-explorer]').forEach(mount);
document.addEventListener('astro:before-swap', () => document.querySelectorAll<HTMLElement>('[data-map-explorer]').forEach(root => root.atlasController?.destroy()));
