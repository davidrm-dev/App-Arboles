# Documentación Técnica: Validador de Lenguajes Formales (UPTC)

## 1. Estructura del Proyecto

El proyecto está construido bajo una arquitectura moderna de interfaz de usuario con **React**, empaquetada como aplicación nativa de escritorio con **Electron**.

```
appArboles/
├── package.json              # Dependencias y scripts de compilación
├── tailwind.config.js        # Configuración del framework de diseño visual
├── public/
│   ├── index.html            # Plantilla base HTML
│   └── electron.js           # Orquestador del ciclo de vida de la ventana nativa
└── src/
  ├── index.js                    # Punto de entrada de React
  ├── index.css                   # Estilos globales y capas de Tailwind
  ├── App.jsx                     # Orquestador de UI y estado global
  ├── grammarLogic.js             # Motor lógico de derivación (GrammarEngine)
  ├── grammarLogic.test.js        # Pruebas unitarias del motor y utilidades
  ├── components/
  │   ├── GrammarInputPanel.jsx   # Formulario de gramática y palabra
  │   ├── GrammarAnalysisPanel.jsx# Resultado de pertenencia y log de derivación
  │   └── TreeViewer.jsx          # Render de árbol particular/general
  └── utils/
    └── grammarUtils.js         # Parseo y validaciones auxiliares
```

## 2. Descripción de Módulos y Funciones Clave

El núcleo lógico de la aplicación reside en la clase `GrammarEngine` (ubicado en `src/grammarLogic.js`).

### `constructor(terminals, nonTerminals, startSymbol, productionsStr)`
- **Propósito:** Inicializar el motor parseando los inputs de usuario (strings) en arreglos y diccionarios tratables. Invoca las validaciones iniciales.
- **Parámetros:** Los elementos de la gramática $G = (V, \Sigma, P, S)$.
- **Retorno:** Instancia de `GrammarEngine`.

### `validateGrammarDefinition(Sigma, V, S, P)`
- **Propósito:** Validar la definición mínima de gramática usada por el motor (alfabeto, no terminales, símbolo inicial y existencia de producciones).
- **Ubicación:** `src/utils/grammarUtils.js`.
- **Retorno:** Mensaje de error (`string`) o `null` si la gramática es válida.

### `parseProductions(str)`
- **Propósito:** Parsear producciones en formato multilinea y soportar `e`, `epsilon` y `λ` como cadena vacía.
- **Ubicación:** `src/utils/grammarUtils.js`.
- **Retorno:** Objeto de reglas por no terminal.

### `validateWordBFS(word)`
- **Propósito:** Implementa un algoritmo BFS (Búsqueda en Anchura) para explorar el espacio de estados aplicando **Derivación por la izquierda**. Garantiza encontrar la ruta más corta sin bucles infinitos.
- **Parámetros:** `word` (String). Palabra a validar.
- **Retorno:** Objeto con el estado `{ isValid: boolean, sequenceLog: Array, steps: Array, error: string }`. `steps` contiene el detalle microscópico de la sustitución para reconstruir el árbol particular.

### `buildParticularTree(derivationSteps)`
- **Propósito:** Lee los pasos generados por la validación exitosa y genera un Abstract Syntax Tree (AST) puro.
- **Flujo:** Realiza búsquedas pre-order recursivas de los nodos hojas "No Terminales" para inyectar allí los nuevos hijos de la derivación aplicada en cada paso.
- **Retorno:** JSON estructurado consumible por `react-d3-tree`.

### `generateGeneralTree(maxDepth)`
- **Propósito:** Mapea el ecosistema de posibilidades de la gramática desde $S$.
- **Parámetros:** `maxDepth` limita la recursividad para evitar desbordamientos de pila en gramáticas cíclicas (ej. $A \to aA$).
- **Retorno:** JSON estructurado con todo el árbol de derivaciones posibles.

## 3. Flujo de Ejecución
1. El usuario interactúa con `App.jsx`, los inputs validan y dan hints visuales.
2. Al pulsar "Procesar", se instancia un `GrammarEngine` dentro de un bloque `try/catch`.
3. El motor limpia y parsea las producciones (reconociendo "λ", "e" o "epsilon" como cadena vacía).
4. Se ejecuta BFS. El motor genera una cola empezando en $S$. Deriva rama por rama, comparando en tiempo real contra $w$.
5. Si $w$ es generada, retorna el historial. `App.jsx` lo toma y dibuja (a) la cadena horizontal y (b) el Árbol Particular renderizado con SVG usando `react-d3-tree`.
6. Al mismo tiempo, se invoca `generateGeneralTree(profundidadElegida)` para armar el mapa global y se dibuja en la UI.

## 4. Pruebas de Funcionamiento

Las pruebas se presentan en dos niveles:
- **Pruebas automatizadas (código):** archivo `src/grammarLogic.test.js` ejecutado con `npm test -- --watchAll=false`.
- **Pruebas funcionales manuales (documento):** casos visibles en UI con entrada/salida y comparación esperado vs actual.

### 4.1 Pruebas Automatizadas (Jest)

Comando ejecutado:
```bash
npm test -- --watchAll=false
```

Resultado actual:
- Test Suites: **1 passed**
- Tests: **10 passed**

Cobertura principal validada por código:
- Aceptación de palabras válidas (`ab`, `aabb`, `aaa`).
- Rechazo de palabras inválidas (`b`, `aab`).
- Soporte de epsilon (`S -> e`).
- Error por producción inválida en parser.
- Validaciones utilitarias de normalización y alfabeto.

### 4.2 Pruebas Funcionales Manuales (Informe)

### Gramática Base Usada
- **Terminales ($\Sigma$):** `a, b`
- **No Terminales ($V$):** `S, A, B`
- **Símbolo Inicial ($S$):** `S`
- **Producciones ($P$):** 
  ```text
  S -> aA | bB
  A -> aA | a
  B -> bB | b
  ```

#### Caso 1 (Válido): Palabra generada correctamente
- **Entrada ($w$):** `aaa`
- **Resultado Esperado:** La palabra pertenece a $L(G)$.
- **Resultado Actual:** Pertenece a $L(G)$ ✓
- **Salida / Log:** `S ⇒ aA ⇒ aaA ⇒ aaa`. Renderiza el árbol particular detallado.

#### Caso 2 (Válido): Rama B de la gramática
- **Entrada ($w$):** `bbb`
- **Resultado Esperado:** La palabra pertenece a $L(G)$.
- **Resultado Actual:** Pertenece a $L(G)$ ✓
- **Salida / Log:** `S ⇒ bB ⇒ bbB ⇒ bbb`.

#### Caso 3 (Inválido): Mezcla de terminales no contemplada en las reglas
- **Entrada ($w$):** `ab`
- **Resultado Esperado:** Falso, no pertenece.
- **Resultado Actual:** No Pertenece ✗. No se dibuja el árbol particular.

#### Caso 4 (Inválido - Restricciones iniciales): Faltan requerimientos mínimos
- **Entrada:** Se quitan todos los terminales y se deja solo `a`.
- **Resultado Esperado:** Alerta de error.
- **Resultado Actual:** Aparece un aviso en rojo: "Se requieren al menos 2 símbolos terminales.".

> Nota para entrega: anexar capturas de pantalla de cada caso (o logs de consola) para cumplir el formato de evidencia solicitado.

## 5. Instrucciones de Compilación y Ejecución

*Nota: Asegúrese de tener instalado Node.js en su sistema.*

1. Abrir terminal en la raíz del proyecto.
2. Instalar dependencias: `npm install`
3. Ejecutar entorno de Desarrollo: `npm run dev`
4. **Para empaquetar el ejecutable (Producción):**
   - Mac: `npm run build:mac` (Genera instalador `.dmg` en la carpeta `/dist`).
   - Windows: `npm run build` (Genera instalador `.exe` portable en la carpeta `/dist`).

## 6. Información del Sistema y Entorno de Desarrollo

| Componente | Especificación / Versión |
| :--- | :--- |
| **Sistema Operativo** | Windows (entorno de validación actual) |
| **Arquitectura Hardware**| No especificada en el entregable |
| **Lenguaje de Programación**| JavaScript (ES6+) / React 18.2.0 |
| **Motor de Escritorio** | Electron 27.0.0 |
| **Empaquetador** | Electron-builder 24.6.4 |
| **Librería de Gráficos AST** | d3 / react-d3-tree 3.6.0 |
| **Estilos UI** | TailwindCSS 3.3.0 |

## 7. Estado Final y Verificación de Requisitos

- Requisitos funcionales completamente implementados:
  - Ingreso de gramática con validaciones de cantidad mínima
  - Ingreso de palabra a validar
  - Señal de pertenencia/no pertenencia
  - Árbol particular generado solo si válido
  - Árbol general siempre generado (profundidad elegida por usuario de 1 a 10)
  - Documentación del motor lógico en `grammarLogic.js`

- Validación de tests automatizados con `npm test`:
  - 10 tests totales
  - 0 fallos
  - Cobertura:
    - casos válidos (ab, aabb, aaa)
    - casos inválidos (b, aab)
    - epsilon (`S -> e`)
    - parser de producción no válida
    - utilidades de normalización y alfabeto

- Flujo de ejecución verificado con logs:
  1. `GrammarInputPanel` recopila datos y lanza `handleValidate()` desde `App`.
  2. `validateInputs()` valida granularmente los valores.
  3. motor `GrammarEngine` parsea y valida gramática.
  4. `validateWordBFS()` determina pertenencia y produce pasos.
  5. `buildParticularTree` y `generateGeneralTree` producen JSON para `react-d3-tree`.

## 8. Casos de prueba (NO cuenta en 40 páginas)

1. gramática base + palabra `aaa` → pertenece, derivación encontrada, árbol particular válido.
2. gramática base + palabra `bbb` → pertenece, derivación encontrada, árbol particular válido.
3. gramática base + palabra `ab` → no pertenece, salida `NO PERTENECE`.
4. gramática inválida (`terminales=1`) → mensaje de error de validación.

## 9. Instrucciones para generar reportes de pantalla

- Abrir proyecto en terminal.
- Ejecutar `npm install`.
- Ejecutar `npm run react-dev` y la app se abre en navegador.
- Capturar (pantallazo) de la UI con los 4 casos de prueba.
- Ejecutar `npm test -- --watchAll=false` y capturar la salida.


