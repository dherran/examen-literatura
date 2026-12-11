// Actividades añadidas. El banco original conserva sus identificadores y su orden.
const authored = [
  ['literatura','b1','figura',1,'boolean','«Sus dientes son perlas» contiene una metáfora.',['true','false'],'true','La expresión identifica los dientes con las perlas sin nexo comparativo.'],
  ['literatura','b1','imagen',2,'fill','En una ___, se identifica un término real con otro figurado por semejanza.',[],'metáfora','El símil usa una comparación explícita.'],
  ['literatura','b1','comentar',3,'open','Compara «tus manos son de hielo» con «tus manos son como el hielo».',[],'','Identifica el recurso retórico, cita el nexo si existe y explica qué cualidad se atribuye a las manos. La primera imagen es metafórica; la segunda, comparativa.'],
  ['economia','marginales','razon',1,'boolean','El coste marginal mide la variación del coste total por unidad adicional.',['true','false'],'true','Se divide el incremento del coste por el incremento de producción.'],
  ['economia','costes','alquiler',2,'classify','Clasifica el alquiler mensual de un local, manteniendo el local y el contrato.',['Coste fijo','Coste variable'],'Coste fijo','Dentro del periodo y la capacidad analizados, su importe no depende de la cantidad producida.'],
  ['economia','marginales','calculo',3,'fill','El coste total pasa de 100 a 136 euros al producir tres unidades adicionales. Escribe el coste marginal medio del tramo en euros, solo como número.',[],'12','El coste marginal medio del tramo es (136 − 100) / 3 = 12 euros por unidad.'],
  ['ingles','future-perfect','estructura',1,'boolean','«Will have finished» uses the Future Perfect Simple.',['true','false'],'true','La estructura es will + have + participio pasado.'],
  ['ingles','future-perfect','verb',2,'fill','Complete with the Future Perfect of finish: By Friday, they ___ the report.',[],'will have finished','El plazo en el futuro fija el momento para el que la acción habrá terminado.'],
  ['ingles','future-perfect','forms',3,'match','Match each verb phrase with its form.',['Future Perfect','Future Continuous','Future Simple'],['Future Perfect','Future Continuous','Future Simple'],'«Will have worked», «will be working» y «will work» representan esas estructuras.', ['will have worked','will be working','will work']],
  ['historia','revoluciones-1848','fecha',1,'fill','¿En qué año tuvo lugar la oleada revolucionaria conocida como la Primavera de los Pueblos? Escribe solo el año.',[],'1848','La expresión denomina la oleada revolucionaria europea de 1848.'],
  ['historia','revoluciones-1848','oleadas',2,'match','Relaciona cada suceso con el año correspondiente.',['1820','1830','1848'],['1820','1830','1848'],'Riego inicia el Trienio Liberal en 1820, Luis Felipe accede al trono en 1830 y se proclama la Segunda República francesa en 1848.',['Pronunciamiento de Riego','Acceso al trono de Luis Felipe','Proclamación de la Segunda República francesa']],
  ['historia','revoluciones-1848','comparar',3,'open','Compara las revoluciones francesas de 1830 y 1848 mediante protagonistas, demandas y resultados.',[],'','Distingue la monarquía de Luis Felipe de la Segunda República. Relaciona cada cambio con sus demandas y ofrece hechos concretos en ambos casos.'],
  ['filosofia','hominizacion','bipedismo',1,'classify','Clasifica el desarrollo del bipedismo.',['Hominización','Humanización'],'Hominización','El bipedismo es un cambio biológico en el linaje humano.'],
  ['filosofia','humillaciones','autores',2,'match','Relaciona cada desplazamiento de la imagen del ser humano con el autor correspondiente.',['Darwin','Marx','Freud'],['Darwin','Marx','Freud'],'La evolución biológica, los condicionantes sociales y el inconsciente ilustran tres de las cuatro humillaciones.',['Continuidad con otras especies','Condicionantes materiales y de clase','Procesos inconscientes']],
  ['filosofia','hominizacion','explicar',3,'open','Distingue hominización y humanización mediante un ejemplo de cada proceso.',[],'','Define los cambios biológicos y los procesos de aprendizaje cultural. Ejemplos posibles: bipedismo y transmisión de una técnica. Explica por qué pertenecen a cada categoría.'],
  ['lengua','tipos','clase',1,'classify','Clasifica «tiene que estudiar».',['Modal de obligación','Aspectual de inicio'],'Modal de obligación','El grupo tener que + infinitivo expresa obligación.'],
  ['lengua','tecnicas','grupo',2,'boolean','En «llegó cansado», el grupo «llegó cansado» es una perífrasis verbal.',['true','false'],'false','Llegó conserva su significado y cansado describe el estado del sujeto.'],
  ['lengua','tecnicas','contraste',3,'open','Compara «va a llover» con «va a Madrid a trabajar».',[],'','Explica cuándo ir pierde su sentido de desplazamiento, identifica el infinitivo y justifica por qué «a trabajar» puede expresar finalidad.'],
];

export const activities = authored.map(([subject, topic, key, difficulty, type, prompt, options, correct, explanation, pairs]) => ({
  subject, topic, id: 'actividad-' + key, difficulty, type, prompt, options, correct, explanation, pairs,
}));

export const resourceTemplates = [
  { title: 'Ficha de refuerzo', text: 'Indica el tema y el objetivo observable. Presenta un ejemplo resuelto, una práctica guiada y una tarea autónoma. Anota el criterio de revisión y programa la próxima comprobación.' },
  { title: 'Rúbrica de desarrollo', text: 'Valora precisión conceptual, evidencia y claridad. Distingue respuesta justificada, parcial y pendiente de revisión. Registra una fortaleza y un siguiente paso.' },
  { title: 'Secuencia de evaluación', text: 'Fija objetivos y condiciones comparables. Aplica una evaluación inicial, trabaja el tema y repite una medida equivalente al final. Incluye una comprobación de retención con una demora documentada.' },
  { title: 'Incorporación de un tema', text: 'Asigna un identificador estable, documenta fuentes, enlaza apuntes e ideas clave, comprueba respuestas y explica su corrección. Revisa el menú, el buscador y las claves de guardado.' },
];
