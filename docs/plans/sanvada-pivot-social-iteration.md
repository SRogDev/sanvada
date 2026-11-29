# Sanvada — Pivot + Social Iteration

Plan de evolución de producto, arquitectura y tesis

**Versión:** 1.0

**Estado:** Dirección estratégica acordada; implementación pendiente.

---

## 1. Propósito de esta iteración

Esta iteración redefine la orientación de Sanvada sin abandonar sus fundamentos técnicos.
Sanvada evoluciona hacia un sistema inteligente de desarrollo humano personalizado que:

- Comprende progresivamente a cada persona mediante Human Context.
- Acompaña y trabaja con su mundo interior.
- Identifica oportunidades de desarrollo relacionadas con sus aspiraciones.
- Toma iniciativa para proponer experiencias significativas.
- Ayuda a trasladar el desarrollo a la vida real.
- Facilita conexiones humanas cuando otras personas pueden contribuir al desarrollo de alguien.
- Aprende de las experiencias y resultados para adaptar su acompañamiento.

El cambio fundamental es que Sanvada no debe convertirse en un lugar donde las personas permanezcan conversando indefinidamente con una IA.

**La conversación es un medio. El desarrollo humano es el propósito. La vida real es el espacio donde debe manifestarse.**

Esta evolución también alinea la tesis con el problema técnico que Sanvada pretende resolver.

## 2. Nueva definición de Sanvada

Sanvada es un sistema inteligente de desarrollo humano personalizado que comprende progresivamente a las personas y las ayuda a desarrollar sus capacidades, avanzar hacia sus aspiraciones y ampliar sus posibilidades de actuar y relacionarse en el mundo.

No es:

- Un chatbot genérico.
- Un tutor académico.
- Una aplicación de productividad.
- Una aplicación de salud mental o diagnóstico.
- Una red social tradicional.
- Una plataforma de cursos o asignaturas.
- Un sistema que impone un catálogo universal de habilidades que todos deben desarrollar.

Sanvada trabaja desde la individualidad de cada persona.
No presupone que todo el mundo quiera emprender, ser más productivo, mejorar su comunicación o perseguir los mismos objetivos.
Su función es comprender qué tiene sentido para cada individuo y ayudarle a avanzar en esa dirección.

### 2.1. Dos dimensiones inseparables

Sanvada trabaja con la relación entre el mundo interior y el mundo exterior.

**Mundo interior**

Está representado por Human Context.
Incluye aspectos como:

- Identidad y autopercepción.
- Emociones y patrones emocionales.
- Pensamientos, creencias e interpretaciones.
- Valores y motivaciones.
- Deseos, intereses y aspiraciones.
- Experiencias personales.
- Capacidades y comportamientos.
- Patrones sociales.
- Conflictos, contradicciones e incertidumbres.
- Relación de la persona consigo misma y con los demás.

Human Context no es una descripción estática ni un perfil de personalidad. Es una representación longitudinal, estructurada, evolutiva y revisable de la persona.

**Mundo exterior**

Es el ámbito donde la persona vive, actúa y se relaciona:

- Experiencias y desafíos.
- Relaciones e interacciones humanas.
- Proyectos personales y profesionales.
- Colaboraciones.
- Nuevas oportunidades.
- Participación en comunidades.
- Acciones y comportamientos observables.

La relación entre ambos es continua:
Lo que vivimos transforma cómo nos comprendemos. Lo que descubrimos de nosotros mismos transforma cómo vivimos.

### 2.2. Principio rector

Sanvada debe aumentar la capacidad de una persona para desenvolverse en el mundo real, no aumentar su dependencia de Sanvada.

Esto no significa que toda conversación deba terminar en una tarea. La reflexión, la comprensión emocional y el autoconocimiento también pueden ser experiencias valiosas por sí mismas.
La acción exterior es fundamental, pero no debe convertirse en una obligación permanente.

## 3. Nuevo ICP: Ideal Customer Profile

### 3.1. Segmento principal

Jóvenes de **18 a 25 años** con aspiraciones, curiosidad y ganas de hacer cosas interesantes con sus vidas, tanto en el ámbito personal como profesional.

No se define este público por su carrera universitaria ni por sus necesidades académicas.

La universidad puede ser un entorno de acceso, distribución y validación, pero no determina el problema que Sanvada busca resolver.

### 3.2. Características del ICP

El usuario ideal puede:

- Tener proyectos, aspiraciones o inquietudes que desea materializar.
- Querer construir una vida más interesante y satisfactoria.
- Sentir que tiene potencial, pero no consigue aprovecharlo plenamente.
- Encontrar obstáculos emocionales, sociales o personales que frenan sus aspiraciones.
- Querer conocerse mejor y comprender sus propias dinámicas.
- Necesitar desarrollar capacidades que no necesariamente forman parte de su educación formal.
- Beneficiarse de experiencias, oportunidades o conexiones humanas que actualmente no encuentra fácilmente.

No es necesario que el usuario tenga objetivos claramente definidos. Descubrir qué quiere hacer también puede formar parte del proceso.

### 3.3. Problemas que Sanvada pretende abordar

Ejemplos de obstáculos relevantes:

| Aspiración | Posibles obstáculos |
| --- | --- |
| Emprender | Miedo al rechazo, inseguridad, tolerancia al riesgo |
| Construir relaciones | Vulnerabilidad, inseguridad social, dificultad para conectar |
| Desarrollar proyectos | Desorganización, inconsistencia, frustración |
| Aprovechar oportunidades | Miedo a equivocarse, falta de iniciativa |
| Crecer profesionalmente | Confianza, comunicación, networking |
| Afrontar responsabilidades | Gestión de presión, estrés, toma de decisiones |
| Descubrir un camino propio | Incertidumbre, autoconocimiento, conflictos internos |

| Componente | Papel en la tesis |
| --- | --- |
| Human Context | Representación longitudinal de la persona |
| Development Agent | Interpretación del contexto y orientación del desarrollo |
| Experience Agent | Evaluación y selección de experiencias |
| Experience Selection Model | Único modelo propio que se entrenará |
| Evidence System | Registro de evidencias y resultados |
| Follow-up | Seguimiento de experiencias |
| Safety / Referral | Salvaguardas y derivación cuando corresponda |

Estos son ejemplos de situaciones, no un catálogo obligatorio de problemas ni capacidades.

### 3.4. Necesidad central

El usuario necesita algo más que información o consejos.

Necesita comprenderse, descubrir qué le está frenando, desarrollar capacidades relevantes, encontrar oportunidades y convertir sus aspiraciones en experiencias reales.

### 3.5. Posicionamiento respecto a la universidad

Sanvada no es una plataforma universitaria.

Su público inicial puede estar compuesto por universitarios y otros jóvenes de 18 a 25 años, pero la propuesta se concentra en las dimensiones humanas que quedan fuera de las asignaturas y los planes de estudio.

La universidad es un posible canal de validación y distribución, no el centro conceptual del producto.

## 4. Human Context: núcleo de comprensión humana

Human Context conserva su papel arquitectónico central.

Es la representación estructurada y longitudinal del mundo interior de una persona, construida progresivamente a partir de evidencias.

No debe confundirse con:

- Una memoria de chat.
- Un perfil estático.
- Una clasificación psicológica.
- Una puntuación de personalidad.
- Una interpretación definitiva de quién es alguien.

### 4.1. Principios de representación

Human Context debe:

1. Ser independiente de cualquier modelo específico.
2. Ser independiente de la interfaz.
3. Evolucionar con nueva evidencia.
4. Preservar interpretaciones históricas mediante versionado.
5. Conservar contradicciones en lugar de resolverlas artificialmente.
6. Representar incertidumbre.
7. Distinguir hechos expresados, observaciones e interpretaciones.
8. Permitir que la persona conozca y controle su representación.
9. Evitar convertir hipótesis del sistema en verdades sobre la persona.
10. Servir como fundamento de las decisiones de Sanvada.

La representación debe contemplar tanto aquello que la persona reconoce conscientemente como aquello que Sanvada puede identificar progresivamente mediante evidencia, siempre distinguiendo el nivel de certeza.

### 4.2. Human Context y Soul API

Soul API sigue siendo una capacidad futura.

Su propósito será permitir consultas autorizadas sobre partes relevantes del contexto humano de una persona.

Principio de diseño:

**Consultar el contexto relevante, no descargar la totalidad de la persona.**

Ejemplos conceptuales:

- Consultar aspiraciones relevantes para una experiencia.
- Recuperar capacidades que la persona quiere desarrollar.
- Consultar preferencias y restricciones pertinentes.
- Obtener contexto relevante para una conexión humana.

No se implementa como requisito central de esta iteración ni debe ampliar el alcance de la tesis.

## 5. Proactividad de Sanvada

Se confirma una orientación proactiva.

Sanvada no debe limitarse a responder cuando el usuario formula una pregunta o solicita ayuda.

Debe poder identificar oportunidades relevantes y proponer acciones.

### 5.1. Comportamientos esperados

Sanvada podrá:

- Identificar oportunidades de desarrollo.
- Detectar patrones que merecen exploración.
- Proponer experiencias relacionadas con aspiraciones.
- Reconocer situaciones de estancamiento.
- Sugerir conexiones humanas.
- Dar seguimiento a experiencias anteriores.
- Adaptar sus propuestas según los resultados.
- Iniciar conversaciones cuando exista una razón relevante para hacerlo.

### 5.2. Límites de la proactividad

La iniciativa debe estar al servicio de la persona.

Sanvada no debe:

- Imponer objetivos.
- Presionar continuamente al usuario.
- Interpretar cualquier dificultad como algo que debe corregirse.
- Convertir el desarrollo humano en productividad permanente.
- Confundir una hipótesis sobre la persona con una certeza.
- Actuar externamente sin autorización.

La proactividad debe respetar autonomía, consentimiento, contexto y oportunidad.

El grado exacto de iniciativa, frecuencia y mecanismos de control deberán concretarse durante el diseño de producto.

## 6. Experiencias y transferencia al mundo real

Las experiencias son uno de los principales mecanismos mediante los cuales Sanvada ayuda a producir desarrollo.

No deben limitarse a ejercicios digitales.

### 6.1. Tipos de experiencias

- **Experiencias interiores**
  - Reflexión guiada.
  - Exploración de valores.
  - Autoconocimiento.
  - Identificación de patrones.
  - Revisión de creencias.
  - Comprensión emocional.
- **Experiencias exteriores**
  - Afrontar un desafío.
  - Participar en una actividad.
  - Presentar una idea.
  - Experimentar con un proyecto.
  - Explorar una oportunidad.
  - Practicar una capacidad en un contexto real.
- **Experiencias sociales**
  - Conocer a una persona.
  - Solicitar orientación.
  - Encontrar un mentor.
  - Colaborar en un proyecto.
  - Participar en una comunidad.
  - Construir relaciones significativas.
- **Experiencias mixtas**

  Combinan reflexión, acción y contacto humano.

  Ejemplo: explorar el miedo a presentar una idea, preparar una presentación, compartirla con alguien y reflexionar sobre el resultado.

### 6.2. Ciclo de aprendizaje

Se conserva el ciclo conceptual:

PERSON → INTERACTION → EVIDENCE → HUMAN CONTEXT → PERSONALIZED UNDERSTANDING → AGENT DECISION → EXPERIENCE → REAL-WORLD OUTCOME → NEW EVIDENCE.

La nueva orientación enfatiza que las experiencias deben poder producir resultados fuera de la aplicación y que estos resultados deben alimentar la evolución de Human Context.

### 6.3. Evaluación

No basta con medir si una recomendación fue aceptada.

Será necesario distinguir:

- Relevancia percibida.
- Aceptación de la experiencia.
- Ejecución efectiva.
- Resultado observado.
- Aprendizaje percibido.
- Cambio percibido en capacidades o comportamientos.
- Persistencia del cambio.
- Adaptación posterior del sistema.

Completar una experiencia no demuestra automáticamente que una persona haya desarrollado una capacidad. La evaluación debe evitar esa inferencia.

## 7. Social Sanvada: conexiones humanas como pilar central

La dimensión social se convierte en un pilar del producto.

Sanvada no será una red social tradicional ni necesita construir un sistema de mensajería propio.

Su propósito es utilizar el conocimiento contextual de las personas para facilitar conexiones humanas que puedan aportar valor real a sus vidas.

### 7.1. Concepto

Sanvada puede identificar que otra persona podría ser valiosa para alguien según el propósito de una posible conexión.

La recomendación debe considerar más que intereses compartidos.

Debe evaluar la compatibilidad entre las necesidades, aspiraciones, experiencias, capacidades, disponibilidad e intención de ambas personas.

### 7.2. Motivos de conexión

Categorías iniciales:

- **Aprendizaje:** alguien puede compartir conocimientos o experiencias.
- **Mentoría:** alguien puede orientar a otra persona.
- **Colaboración:** dos personas podrían desarrollar algo juntas.
- **Comunidad:** personas con intereses o aspiraciones compatibles pueden beneficiarse mutuamente.
- **Apoyo humano:** otra persona puede ofrecer perspectiva, compañía o ayuda.

Estas categorías son una clasificación inicial de diseño, no un algoritmo definitivo.

### 7.3. Flujo conceptual

1. Sanvada identifica una posible oportunidad de conexión.
2. Comprueba que la propuesta tiene sentido para el propósito de la persona.
3. Presenta la recomendación y explica por qué podría ser valiosa.
4. Solicita autorización para iniciar la conexión.
5. La otra persona recibe una propuesta compatible y decide si acepta.
6. Solo después de la aceptación mutua se comparten los datos de contacto autorizados.
7. Las personas continúan su interacción mediante WhatsApp u otro canal externo permitido.
8. Sanvada puede realizar seguimiento voluntario para conocer el resultado de la conexión.

### 7.4. Privacidad y consentimiento

Reglas obligatorias:

- Nunca compartir el WhatsApp de una persona sin su consentimiento explícito.
- Requerir aceptación de ambas partes antes de revelar datos de contacto.
- No exponer el Human Context completo para justificar una conexión.
- Compartir únicamente la información necesaria y autorizada.
- Permitir controlar la disponibilidad para recibir conexiones.
- Respetar el rechazo y evitar insistencias.
- No convertir información sensible en criterios de emparejamiento sin justificación, consentimiento y protección apropiada.

### 7.5. Qué no construir

- Chat interno como requisito del producto.
- Feed social tradicional.
- Sistema de seguidores como mecanismo central.
- Red social basada en publicaciones y métricas de popularidad.
- Marketplace genérico de contactos.

La conexión humana debe tener un propósito relacionado con el desarrollo de las personas.

### 7.6. Social como experiencia de desarrollo

Las conexiones no son un añadido externo a las experiencias.

Una conexión humana puede ser la experiencia más adecuada para una persona en determinado momento.

Social Sanvada debe integrarse con Human Context, la inteligencia de desarrollo y el sistema de experiencias, no convertirse en un producto independiente.

## 8. Composio: integración como infraestructura intercambiable

Se incorpora Composio como posible capa de integración con herramientas y servicios externos.

Sin embargo, su papel debe quedar delimitado.

### 8.1. Qué aporta Composio

Composio puede facilitar:

- Conexión con aplicaciones externas.
- Autenticación y gestión de cuentas conectadas.
- Ejecución de acciones autorizadas.
- Acceso a capacidades externas que permitan realizar experiencias.

Puede ayudar a Sanvada a trasladar determinadas propuestas a acciones concretas.

### 8.2. Qué no es Composio

Composio no es:

- El núcleo de inteligencia de Sanvada.
- El sistema que comprende a la persona.
- El responsable de decidir qué necesita desarrollar.
- El motor de selección de experiencias.
- Un sustituto de Human Context.
- Una plataforma universal de automatización dentro de Sanvada.

Sanvada no debe convertirse en Polygrow.

### 8.3. Principios arquitectónicos

1. Composio debe ser una infraestructura intercambiable.
2. La lógica de desarrollo humano debe permanecer dentro de Sanvada.
3. Las experiencias deben ser definidas por el dominio de Sanvada.
4. Las integraciones deben servir a objetivos y experiencias concretos.
5. Las acciones externas necesitan autorización explícita.
6. Los permisos deben ser granulares.
7. Debe existir una alternativa cuando Composio no esté disponible.

Las capacidades de Sanvada no deben depender conceptualmente de Composio.

La arquitectura debe permitir sustituir Composio por otra infraestructura sin reescribir la lógica central del producto.

### 8.4. Relación con Social Sanvada

No se debe asumir que Composio es necesario para implementar las conexiones humanas.

El mecanismo de recomendaciones, consentimiento y aceptación mutua pertenece al dominio de Sanvada.

Composio podría facilitar determinadas integraciones externas si posteriormente resultan necesarias.

La implementación de Composio no es un requisito para completar la tesis.

## 9. Nueva alineación de la tesis

La tesis debe reflejar el problema técnico real de Sanvada.

No debe convertirse en una investigación psicológica clínica ni limitarse a entrenar un modelo que selecciona experiencias.

### 9.1. Título provisional

**Diseño e implementación de un sistema inteligente de desarrollo humano personalizado basado en el modelado longitudinal del contexto humano y la selección adaptativa de experiencias.**

El título es provisional y deberá ajustarse a los requisitos formales de la nueva orden de tesis.

### 9.2. Problema de investigación

Los sistemas conversacionales pueden generar consejos y recomendaciones a partir de información contextual limitada, pero presentan dificultades para mantener una representación longitudinal, estructurada y revisable de una persona y utilizarla para seleccionar experiencias personalizadas cuyos resultados puedan observarse en la vida real.

Sanvada plantea una arquitectura que integra comprensión humana longitudinal, toma de decisiones personalizada y evaluación de experiencias.

### 9.3. Pregunta de investigación

¿En qué medida un sistema inteligente que construye y actualiza una representación longitudinal del contexto humano de una persona puede utilizarla para seleccionar experiencias personalizadas, relevantes para sus aspiraciones y necesidades, que contribuyan a producir cambios observables en su vida cotidiana?

### 9.4. Objetivo general provisional

Diseñar, implementar y evaluar un sistema inteligente de desarrollo humano personalizado que modele longitudinalmente el contexto humano de jóvenes de 18 a 25 años y utilice dicha representación para seleccionar experiencias adaptativas, evaluando su relevancia, ejecución y transferencia a situaciones de la vida real.

### 9.5. Dimensiones de evaluación

**A. Comprensión humana**

Evaluar si el sistema construye una representación útil y suficientemente fiel de la persona.

Indicadores posibles:

- Fidelidad percibida por el usuario.
- Consistencia de la representación.
- Capacidad de actualizar información.
- Gestión de incertidumbre y contradicciones.
- Calidad de las interpretaciones.
- Evolución de la representación con nueva evidencia.

**B. Selección de experiencias**

Evaluar si el sistema selecciona experiencias adecuadas.

Indicadores posibles:

- Relevancia respecto a aspiraciones.
- Compatibilidad contextual.
- Viabilidad.
- Valor percibido.
- Adecuación del desafío.
- Preferencia frente a recomendaciones alternativas.
- Calidad de la personalización.

**C. Transferencia a la vida real**

Evaluar si las experiencias se ejecutan y generan resultados relevantes.

Indicadores posibles:

- Tasa de aceptación.
- Tasa de ejecución.
- Evidencia de acciones externas.
- Aprendizajes identificados.
- Cambios percibidos en capacidades.
- Evolución de comportamientos.
- Persistencia de los resultados.
- Calidad de la adaptación posterior.

Se deberán diferenciar resultados observacionales de resultados causales. La atribución de mejoras a Sanvada requerirá un diseño de evaluación apropiado.

### 9.6. Componentes técnicos involucrados

La arquitectura seguirá separando dominio, aplicación, infraestructura e interfaz.

Zod seguirá siendo una pieza arquitectónica de primera clase para validar contratos, entradas, salidas estructuradas y datos relevantes.

Se conserva Postgres como fuente de verdad y Supermemory como infraestructura de recuperación semántica, no como fuente de verdad del contexto humano.

### 9.7. Alcance del modelo propio

Se mantiene la decisión anterior:

**El único modelo propio entrenado para la tesis será el Experience Selection Model.**

No se añadirá un Human Context Model propio como segundo modelo de investigación.

Human Context se implementará mediante una arquitectura estructurada que pueda utilizar modelos externos sin depender de ellos.

### 9.8. Alcance social de la tesis

Social Sanvada forma parte de la visión del producto y de su arquitectura conceptual.

Las conexiones humanas se consideran un tipo de experiencia.

La tesis podrá contemplar un prototipo acotado de recomendaciones de conexión y estudiar su viabilidad, pero no debe convertirse en una investigación independiente de redes sociales ni exigir desarrollar una plataforma social completa.

La profundidad de esta implementación se determinará según la nueva orden de tesis y los recursos disponibles.

## 10. Seguridad, autonomía y límites

Se conservan los principios de seguridad anteriores:

- Sanvada no realiza diagnósticos psicológicos.
- No asigna puntuaciones globales de salud mental o personalidad.
- No sustituye profesionales ni atención especializada.
- Debe reconocer situaciones en las que corresponde derivar a profesionales.
- No debe imponer interpretaciones sobre la identidad de una persona.
- Debe preservar el control del usuario sobre su representación.
- Las acciones externas requieren autorización.
- Las conexiones sociales requieren consentimiento mutuo.
- El desarrollo humano no debe convertirse en una fuente adicional de presión, dependencia o vigilancia.

## 11. Plan de implementación de la iteración

La siguiente secuencia organiza el trabajo. No presupone que todos los componentes deban implementarse simultáneamente.

### Iteración 1 — Product Pivot

- Actualizar la definición de Sanvada.
- Incorporar la nueva orientación de desarrollo humano.
- Documentar el ICP de 18 a 25 años.
- Actualizar el problema que resuelve el producto.
- Documentar la relación entre mundo interior, Human Context y mundo exterior.
- Incorporar el principio de transferencia a la vida real.
- Actualizar la documentación de producto y arquitectura que haya quedado desalineada.

**Resultado:** una definición coherente de qué es Sanvada, para quién existe y qué pretende conseguir.

### Iteración 2 — Social Foundation

- Incorporar las conexiones humanas como pilar de producto.
- Definir el dominio de conexiones.
- Definir los motivos y criterios de recomendación.
- Diseñar el flujo de aceptación mutua.
- Especificar privacidad, consentimiento y permisos.
- Definir el intercambio de datos de contacto.
- Establecer cómo se registra el resultado de una conexión como evidencia.

**Resultado:** diseño funcional y arquitectónico de Social Sanvada, con un alcance inicial implementable.

### Iteración 3 — Proactive Development

- Alinear Development Agent con la nueva orientación.
- Definir cómo identifica oportunidades de desarrollo.
- Incorporar la iniciativa proactiva.
- Relacionar aspiraciones, contexto y experiencias.
- Definir seguimiento y adaptación.
- Evitar propuestas repetitivas o prescriptivas.

**Resultado:** Sanvada puede proponer experiencias y oportunidades sin depender exclusivamente de solicitudes explícitas.

### Iteración 4 — Composio Integration Foundation

- Evaluar las integraciones realmente necesarias.
- Identificar acciones externas que aporten valor a experiencias concretas.
- Definir una interfaz de integración independiente del proveedor.
- Diseñar autorización y permisos granulares.
- Implementar Composio solo cuando exista un caso de uso justificado.
- Mantener una alternativa sin Composio.

**Resultado:** una arquitectura preparada para ejecutar experiencias mediante herramientas externas sin acoplar el núcleo de Sanvada al proveedor.

### Iteración 5 — Thesis Alignment

- Adaptar el documento de tesis a la nueva orientación.
- Reformular problema, pregunta y objetivos.
- Identificar variables e indicadores.
- Definir protocolo de evaluación.
- Delimitar el prototipo y el alcance experimental.
- Alinear el trabajo del Experience Selection Model con la evaluación integral.

**Resultado:** una tesis coherente con el producto y con una contribución técnica evaluable.

### Iteración 6 — First User Validation

- El fundador será el primer usuario de Sanvada.
- Se utilizará la experiencia real de uso para evaluar si el sistema se aproxima a la visión del producto.
- Aspectos a observar:
  - ¿Sanvada comprende progresivamente a la persona?
  - ¿Sus interpretaciones resultan útiles y reconocibles?
  - ¿Detecta oportunidades que la persona no había identificado?
  - ¿Propone experiencias que realmente tienen sentido?
  - ¿Ayuda a pasar de la reflexión a la acción?
  - ¿Facilita conexiones humanas valiosas?
  - ¿Recuerda lo que ha ocurrido y adapta su comportamiento?
  - ¿Se siente como un compañero de desarrollo y no como otra fuente de obligaciones?

Esta primera experiencia será una fuente de aprendizaje de producto, no una demostración científica de eficacia.

## 12. Criterios de éxito de Pivot + Social Iteration

La iteración habrá cumplido su propósito cuando:

1. La documentación describa coherentemente la nueva identidad de Sanvada.
2. El ICP esté definido y diferenciado de una aplicación académica.
3. Human Context esté alineado con su papel de representación del mundo interior.
4. La proactividad esté incorporada a la visión funcional.
5. Las experiencias contemplen reflexión, acción y relaciones humanas.
6. Social Sanvada tenga un diseño de dominio, flujo y privacidad definido.
7. Composio esté delimitado como infraestructura intercambiable.
8. La tesis refleje el problema técnico de comprensión, selección y transferencia.
9. Se conserve la decisión de entrenar únicamente el Experience Selection Model.
10. El producto esté preparado para la primera validación con su fundador como usuario.

## 13. Decisiones que permanecen abiertas

No deben considerarse decisiones tomadas:

- El algoritmo concreto de matching social.
- Los criterios y pesos de compatibilidad.
- La frecuencia y condiciones de la iniciativa proactiva.
- El mecanismo definitivo de disponibilidad social.
- Las integraciones específicas de Composio.
- El alcance exacto del prototipo social.
- Los instrumentos y duración del estudio experimental.
- Los umbrales cuantitativos de éxito.
- El título y estructura definitivos de la tesis, sujetos a la nueva orden académica.

Estas decisiones deben resolverse con evidencia, diseño y restricciones reales, no mediante suposiciones.

## 14. Dirección final

Sanvada debe ser un sistema que conoce progresivamente a una persona, trabaja con su mundo interior y utiliza esa comprensión para ayudarla a desarrollar sus capacidades, perseguir sus aspiraciones, vivir experiencias significativas y encontrar a otras personas que puedan contribuir a su camino.

No busca mantener a las personas dentro de una conversación.

Busca ampliar lo que pueden comprender, experimentar, construir y vivir.

**Sanvada: comprender a la persona para ayudarla a expandir sus posibilidades en el mundo.**

---

*Fuente: documento Word enviado por Roger, 2026-11-29 (`Pivot_San__261122_145610.docx`). Plan v1.0 completo, secciones 1–14. Transcrito a Markdown sin cambiar el contenido.*
