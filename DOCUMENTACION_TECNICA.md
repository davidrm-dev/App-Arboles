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
    ├── index.js              # Punto de entrada de React
    ├── index.css             # Estilos globales y capas de Tailwind
    ├── App.jsx               # UI Principal: Gestiona estados y eventos del usuario
    └── grammarLogic.js       # Core Lógico: Clase GrammarEngine y algoritmos de grafos
```

## 2. Descripción de Módulos y Funciones Clave

El núcleo lógico de la aplicación reside en la clase `GrammarEngine` (ubicado en `src/grammarLogic.js`).

### `constructor(terminals, nonTerminals, startSymbol, productionsStr)`
- **Propósito:** Inicializar el motor parseando los inputs de usuario (strings) en arreglos y diccionarios tratables. Invoca las validaciones iniciales.
- **Parámetros:** Los elementos de la gramática $G = (V, \Sigma, P, S)$.
- **Retorno:** Instancia de `GrammarEngine`.

### `validateGrammar()`
- **Propósito:** Validar que se cumplan las restricciones impuestas por los requerimientos: $\ge 2$ terminales, $\ge 3$ no terminales, $\ge 3$ producciones.
- **Retorno:** Dispara un `Error` descriptivo si hay un fallo de validación, deteniendo el flujo para alertar al usuario.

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
6. Al mismo tiempo, se invoca `generateGeneralTree()` para armar el mapa global de profundidad 4 y se dibuja a la derecha de la UI.

## 4. Pruebas de Funcionamiento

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
- **Resultado Actual:** Pertenece a $L(G)$ ✓
- **Salida / Log:** `S ⇒ aA ⇒ aaA ⇒ aaa`. Renderiza el árbol particular detallado.

#### Caso 2 (Válido): Rama B de la gramática
- **Entrada ($w$):** `bbb`
- **Resultado Actual:** Pertenece a $L(G)$ ✓
- **Salida / Log:** `S ⇒ bB ⇒ bbB ⇒ bbb`.

#### Caso 3 (Inválido): Mezcla de terminales no contemplada en las reglas
- **Entrada ($w$):** `ab`
- **Resultado Esperado:** Falso, no pertenece.
- **Resultado Actual:** No Pertenece ✗. No se dibuja el árbol particular.

#### Caso 4 (Inválido - Restricciones iniciales): Faltan requerimientos mínimos
- **Entrada:** Se quitan todos los terminales y se deja solo `a`.
- **Resultado Esperado:** Alerta de error.
- **Resultado Actual:** Aparece un aviso en rojo: "Error de Validación: Requisito no cumplido: Se requieren al menos 2 símbolos terminales (Ingresados: 1)".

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
| **Sistema Operativo** | macOS (Darwin / APFS) |
| **Arquitectura Hardware**| ARM64 (Apple Silicon) |
| **Lenguaje de Programación**| JavaScript (ES6+) / React 18.2.0 |
| **Motor de Escritorio** | Electron 27.0.0 |
| **Empaquetador** | Electron-builder 24.6.4 |
| **Librería de Gráficos AST** | d3 / react-d3-tree 3.6.0 |
| **Estilos UI** | TailwindCSS 3.3.0 |
