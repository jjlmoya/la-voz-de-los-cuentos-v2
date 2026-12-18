"""Genera fichas del reparto. El coordinador integra avistamientos tras revisar las imágenes."""
import json
import argparse
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
parser=argparse.ArgumentParser()
parser.add_argument('--activar-catalogo', action='store_true', help='Escribir las fichas finales en metadata tras completar arte y referencias.')
ARGS=parser.parse_args()
PENDING=ROOT/'docs/produccion/carlota-cucaracha/catalogo-pendiente'
NS='carlota-cucaracha'
SAGA=f'{NS}:saga:principal'
STYLE=f'{NS}:estilo:principal'
WORLD='vastoria:mundo:principal'
def ref(relation,id): return dict(relation=relation,id=id)
def write(path,data):
 p=(ROOT if ARGS.activar_catalogo else PENDING)/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def base(id,kind,title,refs):return dict(id=id,kind=kind,title=title,status='propuesta',version=1,language='es-ES',references=refs)
# Las fichas revisadas conservan las voces, las etapas y los encargos de cada cabeza.
# Se editan en perfiles-revisados.json y se comprueban con carlota-characters.test.mjs.
profiles=json.loads(Path(__file__).with_name('perfiles-revisados.json').read_text())['profiles']
for slug, entries in profiles.items():
 directory=Path('metadata')/NS/'personajes'/slug
 for name, data in entries.items():
  write(directory/f'{name}.json',data)
story=f'{NS}:cuento:carlota-y-el-tremendo-tac'
saga=base(SAGA,'saga','Carlota Cucaracha',[ref('estilo',STYLE),ref('protagonista',f'{NS}:personaje:carlota-cucaracha'),ref('mundo',WORLD),ref('cuento',story),ref('portada',f'{NS}:ilustracion:saga')])
saga.update(slug=NS,logline='Carlota explora un mundo inmenso entre raíces, piedras y hojas. Su curiosidad y su claqué suelen poner en marcha la aventura.',readerTagline='Una exploradora con ritmo en las patitas.',audience=dict(ageMin=4,ageMax=8,description='Para leer y explorar en familia.'),presentation=dict(hero=f'{NS}:ilustracion:saga',world=WORLD,invitation='¿Oyes ese tac? Carlota ya ha encontrado algo.',description='Acompaña a Carlota por Vastoria, donde una raíz puede esconder un camino y una piedra parece una colina.'))
write(Path('metadata')/NS/'saga.json',saga)
style={'id': 'carlota-cucaracha:estilo:principal', 'kind': 'estilo', 'title': 'El mundo cálido de Carlota', 'status': 'aprobado', 'version': 1, 'language': 'es-ES', 'medium': 'Ilustración infantil pintada según la referencia aprobada de Carlota.', 'palette': {'castano': '#824826', 'dorado': '#e7b848', 'verde': '#799c3c', 'rosa': '#e9788e', 'crema': '#f9e3ad'}, 'visualRules': ['Usar docs/referencias/carlota-cucaracha/carlota-referencia.webp como referencia visual aprobada de la protagonista.', 'Conservar el aspecto y vestuario de Carlota en cada apertura y retrato.', 'Conservar los contornos, la paleta, la pincelada y el sombreado de la referencia aprobada. Evitar el acabado de render 3D.', 'Personajes expresivos, composición clara y perspectiva próxima al suelo.', 'Dos brazos visibles y dos piernas para Carlota, conforme a su referencia.', 'Carlota mantiene la escala cotidiana de una cucaracha. Las rosas enteras son muchísimo mayores que ella, las hojas son recorribles y las raíces forman relieves.', 'La referencia aprobada fija personaje y técnica pictórica. Su fondo floral no fija la escala botánica ni se repite como fondo de las aperturas.', 'Alternar encuadres y escalas según la acción, conservando la geografía de cada lugar. c01 y c02 se sitúan cerca de casas entre raíces.'], 'references': [{'relation': 'saga', 'id': 'carlota-cucaracha:saga:principal'}]}
write(Path('metadata')/NS/'estilo.json',style)
a=base(f'{NS}:ilustracion:saga','ilustracion','Carlota Cucaracha en Vastoria',[ref('saga',SAGA),ref('estilo',STYLE)])
a.update(version=2,file=f'metadata/{NS}/imagenes/saga-vastoria.webp',alt='Carlota camina por el Rosal del Estanque en Vastoria, entre rosas enormes, casas bajo raíces y un estanque del bosque occidental.')
write(Path('metadata')/NS/'ilustraciones/saga.json',a)
p=ROOT/'metadata/mundos/vastoria/mundo.json';w=json.loads(p.read_text());r=ref('saga',SAGA)
if r not in w['references']:w['references'].append(r)
if ARGS.activar_catalogo: write(p.relative_to(ROOT),w)
species=[('cucaracha','Cucaracha','fauna','Las antenas','Tiene antenas largas y un cuerpo protegido por un caparazón.','Se mueve entre raíces y busca apoyos en el suelo.'),('caracol','Caracol','fauna','La concha','La concha en espiral forma parte de su cuerpo.','Avanza con el cuerpo próximo al suelo y encuentra refugio en lugares húmedos.'),('mariposa','Mariposa','fauna','Las alas','Sus alas se despliegan a ambos lados de un cuerpo fino.','Puede volar entre plantas y posarse en hojas.'),('rosal','Rosal','flora','Los pétalos','Sus flores tienen pétalos y sus ramas llevan hojas.','Las ramas y hojas ofrecen rincones de sombra cerca del suelo.'),('junco','Junco','flora','Los tallos','Tiene tallos largos que crecen agrupados.','Se observa en la orilla húmeda del estanque.'),('roble','Roble','flora','La hoja','Sus hojas tienen bordes lobulados.','Sus raíces forman relieves y rincones que recorren los habitantes pequeños.'),('cochinilla','Cochinilla','fauna','Las placas','Su cuerpo bajo está cubierto por pequeñas placas articuladas.','Recorre la hojarasca húmeda y busca rincones protegidos.')]
# Fichas de especies se materializan cuando el coordinador aporta los avistamientos reales.
# JSON esperado en avistamientos.json: {"cucaracha":[{"story":"...","block":"...","target":{...}}], ...}
source=Path(__file__).with_name('avistamientos.json')
sightings=json.loads(source.read_text()) if source.exists() else {}
for slug,title,category,feature,desc,observation in species:
 active=Path('metadata/mundos/vastoria/bestiario')/f'{slug}.json'
 if (ROOT/active).exists():
  write(active,json.loads((ROOT/active).read_text()))
  continue
 data=base(f'vastoria:especie:{slug}','especie',title,[ref('mundo',WORLD),ref('cuento',story)])
 data.update(slug=slug,category=category,featureLabel=feature,description=desc,observation=observation,file=f'metadata/mundos/vastoria/bestiario/{slug}.webp',alt=f'Boceto de campo de {title.lower()}, un ejemplar completo sobre fondo transparente.',sightings=sightings.get(slug,[]))
 if slug in sightings:
  write(active,data)
 else:
  draft=ROOT/'docs/produccion/carlota-cucaracha/bestiario-pendiente'/f'{slug}.json'
  draft.parent.mkdir(parents=True,exist_ok=True)
  draft.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
