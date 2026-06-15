# Overview Notes about this project

- a system to document various Laravel / Inertia / React projects
- no auth needed - I will be the only one using it
- must be able to register a app to document
- inside the selected app you will document
- I imagine a canvas view to document all the workflow paths for the specific app
- you have different blocks for the different elements in laravel
- drag them on the canvas to create a process flow structure
- example:
  - route block
  - controller block
  - react page block
  - on route block you set the type [GET, POST etc.]
    - you set the permissions
  - on controller block you set the method and type [public, private etc.] 
  - you also map other methods this method uses
  - from the controller you map a service or modal block
  - each has properties like table and fields it uses
- a app will have multiple of these workflows
- pages and components will also be extended with attributes etc.
- then you will have a global search that will tie all these data workflows together. If I search a table name or field, it will show what workflows and blocks it trigger, helping me to know what impact changes has.

- setup a light professional theme for this project
- we will focus on creating our own componnets with JSX, tailwind and typescript
- minimize 3rd party libraries
- compare a library for drag-and-drop vs creating our own