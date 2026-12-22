import json

src = json.load(open('/tmp/m.json'))
causas = src['causas']

FAMILIAS = {
    '1': '1. Gestión preventiva de la empresa',
    '2': '2. Factores de la organización del trabajo',
    '3': '3. Factores individuales',
    '4': '4. Factores asociados al medio',
    '5': '5. Factores tecnológicos',
    '6': '6. Factores externos',
    '7': '7. Otros',
}
GRUPOS = {
    '11': '11. Gestión de la prevención (que influyeron en el accidente)',
    '12': '12. Actividades preventivas',
    '21': '21. Jornadas de trabajo y descansos',
    '22': '22. Carga mental y física en el trabajo',
    '23': '23. Formación, capacitación e información',
    '24': '24. Clima organizacional',
    '31': '31. Condiciones de salud',
    '32': '32. Factores del comportamiento',
    '41': '41. Condiciones estructurales y deficiencias de lugares de trabajo',
    '42': '42. Condiciones climáticas y geográficas adversas',
    '43': '43. Señalización',
    '44': '44. Condiciones del medio ambiente natural',
    '45': '45. Condiciones de riesgo en el espacio de trabajo',
    '46': '46. Factores de riesgos químicos y biológicos',
    '51': '51. Características de los vehículos',
    '52': '52. Sistemas de protección activa de vehículos',
    '53': '53. Sistema de protección pasiva de vehículos',
    '54': '54. Fallas en vehículos',
    '55': '55. Máquinas y herramientas',
    '61': '61. Fuerza mayor',
    '79': '7. Otros factores',
}

SUB = {
    '1206': [
        ('1206a', 'Falta de EPP.', 'No se ha suministrado EPP.'),
        ('1206b', 'EPP no adecuados al riesgo que materializó el accidente.', 'Los EPP suministrados no son adecuados al riesgo del accidente producido.'),
        ('1206c', 'EPP en malas condiciones por falta de mantención o renovación.', 'Los EPP suministrados se encuentran en malas condiciones y no protegen bien a los trabajadores debido a que no están sometidos a un plan de control, mantenimiento y renovación.'),
        ('1206d', 'No hay supervisión para el uso de elementos de protección personal.', 'La empresa no dispone de un sistema de supervisión de uso de elementos de protección personal.'),
    ],
    '2301': [
        ('2301a', 'Conductor(a) sin capacitación y/o adiestramiento insuficiente para conducir el vehículo del accidente.', 'Para el caso de conductores de vehículos solamente, dado que es una causa importante de accidentes respecto a maquinaria pesada.'),
    ],
    '2401': [
        ('2401a', 'De jefaturas.', 'El maltrato que se constata es ejercido por autoridades, directivos, mandos superiores.'),
        ('2401b', 'De compañeros(as) de trabajo.', 'El maltrato que se constata se ejerce entre colegas o pares de trabajo.'),
    ],
    '3107': [
        ('3107a', 'Incapacidad física.', 'Insuficiencia o inhabilidad física para realizar la tarea.'),
        ('3107b', 'Incapacidad mental.', 'Insuficiencia o inhabilidad mental para realizar la tarea.'),
    ],
    '3201': [
        ('3201a', 'Conducción de vehículo o realización de la tarea bajo la influencia del alcohol o estado de ebriedad.', 'Contempla conducción de vehículos o ejecución de tareas estando bajo efectos agudos del consumo de alcohol.'),
        ('3201b', 'Peatón bajo la influencia del alcohol.', 'Contempla la circulación de peatones estando bajo efectos agudos del consumo de alcohol.'),
        ('3201c', 'Pasajero u ocupante bajo la influencia del alcohol.', 'Contempla consumo de alcohol o presencia de alcohol en la sangre en pasajeros u ocupantes de maquinarias/vehículos.'),
        ('3201d', 'Trabajar bajo la influencia del alcohol.', 'Contempla el desarrollo de las actividades laborales estando bajo la influencia del alcohol.'),
    ],
    '3202': [
        ('3202a', 'Conducción de vehículo o realización de la tarea bajo la influencia de drogas ilícitas.', 'Implica la conducción de vehículos y la operación de maquinaria bajo los efectos agudos del consumo de drogas ilícitas.'),
        ('3202b', 'Peatón bajo la influencia de drogas ilícitas.', 'Implica la circulación de peatones bajo los efectos agudos del consumo de drogas ilícitas.'),
        ('3202c', 'Pasajero u ocupante bajo la influencia de drogas ilícitas.', 'Implica la realización de tareas por parte de pasajeros u ocupantes, bajo los efectos agudos del consumo de drogas ilícitas.'),
        ('3202d', 'Trabajar bajo la influencia de las drogas.', 'Contempla el desarrollo de las actividades laborales estando bajo la influencia de las drogas.'),
    ],
    '4201': [
        ('4201a', 'Camino resbaladizo por llovizna/lluvia.', 'Riesgo de pérdida de control del vehículo por lluvia que afecta adherencia al camino.'),
        ('4201b', 'Camino resbaladizo por nieve.', 'Riesgo de pérdida de control del vehículo por nieve que afecta adherencia al camino.'),
        ('4201c', 'Camino resbaladizo por formación de hielo.', 'Riesgo de pérdida de control de vehículo por formación de hielo que afecta adherencia al camino.'),
    ],
}

out = []
for x in causas:
    c = x['c']
    if c == '5108':
        c = '5199'
    item = {'c': c, 'g': x['g'], 'e': x.get('e', '')}
    out.append(item)
    for (sc, g, e) in SUB.get(c, []):
        out.append({'c': sc, 'g': g, 'e': e})

for item in out:
    pre = item['c'][:2]
    item['grupo'] = GRUPOS[pre]
    item['familia'] = FAMILIAS[item['c'][0]]

codes = [i['c'] for i in out]
assert len(codes) == len(set(codes)), 'duplicados'
res = {
    'fuente': 'Anexo I de la Guía de investigación de accidentes del trabajo a través del método del árbol de causas (matriz de factores de causas, también Anexo 3 del P-011-SGI v12)',
    'familias': list(FAMILIAS.values()),
    'grupos': [GRUPOS[k] for k in GRUPOS],
    'causas': out,
}
json.dump(res, open('src/lib/matrizCausas.json', 'w'), ensure_ascii=False, indent=0)
print(len(out), 'causas')
import collections
print(collections.Counter(i['grupo'] for i in out))
