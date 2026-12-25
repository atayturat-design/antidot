// Реестр фигур-людей: запоминает всех, кого создали до x_models_people.js (кто именно — по файлу в стеке).
window.HUMANS=[];{const p=makeHuman;makeHuman=function(girl){const m=p(girl);HUMANS.push({m,girl:!!girl,src:String(new Error().stack)});return m}}
