// Catálogo de la panadería: productos, precios y fotos.
// Para usar tus propias fotos, cambia el nombre de archivo en FOTOS
// o asigna directamente p.img con la ruta de tu imagen (por ejemplo 'img/concha.jpg').
(function (global) {
  const PRODUCTOS = [
    // Pasteles: precio según tamaño
    { id: 'tres-leches', tipo: 'pastel', nombre: 'Pastel de tres leches',
      descripcion: 'Bizcocho esponjoso bañado en tres leches, con crema batida y canela.',
      tamanos: { chico: 280, mediano: 420, grande: 590 } },
    { id: 'chocolate', tipo: 'pastel', nombre: 'Pastel de chocolate',
      descripcion: 'Pan de chocolate húmedo, relleno y cubierto de betún de cacao.',
      tamanos: { chico: 300, mediano: 450, grande: 620 } },
    { id: 'zanahoria', tipo: 'pastel', nombre: 'Pastel de zanahoria',
      descripcion: 'Con nuez y especias, cubierto de betún de queso crema.',
      tamanos: { chico: 290, mediano: 430, grande: 600 } },
    { id: 'imposible', tipo: 'pastel', nombre: 'Pastel imposible',
      descripcion: 'Flan casero sobre pan de chocolate, con un toque de cajeta.',
      tamanos: { chico: 310, mediano: 460, grande: 640 } },
    { id: 'fresas-crema', tipo: 'pastel', nombre: 'Pastel de fresas con crema',
      descripcion: 'Pan de vainilla con fresas frescas y crema chantilly.',
      tamanos: { chico: 320, mediano: 470, grande: 650 } },
    { id: 'elote', tipo: 'pastel', nombre: 'Pan de elote',
      descripcion: 'Hecho con elote tierno, como lo hacían las abuelas.',
      tamanos: { chico: 180, mediano: 260, grande: 350 } },

    // Pan dulce: precio por pieza
    { id: 'concha', tipo: 'pan', nombre: 'Concha', precio: 14,
      descripcion: 'De vainilla o chocolate, recién horneada cada mañana.' },
    { id: 'oreja', tipo: 'pan', nombre: 'Oreja', precio: 15,
      descripcion: 'Hojaldre crujiente y caramelizado.' },
    { id: 'cuerno', tipo: 'pan', nombre: 'Cuerno', precio: 16,
      descripcion: 'Suave, con mantequilla, ideal para el café.' },
    { id: 'polvoron', tipo: 'pan', nombre: 'Polvorón', precio: 10,
      descripcion: 'Se deshace en la boca. De naranja o de nuez.' },
    { id: 'rol-canela', tipo: 'pan', nombre: 'Rol de canela', precio: 22,
      descripcion: 'Enrollado con azúcar y canela, con glaseado ligero.' },
    { id: 'bolillo', tipo: 'pan', nombre: 'Bolillo', precio: 4,
      descripcion: 'Crujiente por fuera y suave por dentro.' },
    { id: 'cochinito', tipo: 'pan', nombre: 'Cochinito', precio: 12,
      descripcion: 'De piloncillo, como el de siempre.' },
  ];

  // Fotos con licencia libre de Wikimedia Commons. La página de cada archivo
  // (enlace "credito") muestra su autor y licencia. Si una foto no carga,
  // se usa la ilustración de img/ como respaldo.
  const FOTOS = {
    'tres-leches': 'TresLechesCake.jpg',
    'chocolate': 'Walmart_Triple_Chocolate_Cake_(1).jpg',
    'zanahoria': 'Carrot_cake.jpg',
    'imposible': 'Chocochocoflan.jpg',
    'fresas-crema': 'Strawberry_Cream_Cake.jpg',
    'elote': 'Pan_de_elote.jpg',
    'concha': 'Concha_(pan_dulce_mexicano)_02.JPG',
    'oreja': 'Oreja_(pan_dulce_mexicano)_-_3.jpg',
    'cuerno': 'Cuerno_(pan_dulce_mexicano)_-_1.jpg',
    'polvoron': 'Polvorones.jpg',
    'rol-canela': 'Cinnamon_rolls_fully_baked.jpg',
    'bolillo': 'Bread_mexican_pan_mexicano_bolillo_(2).jpg',
    'cochinito': 'CuajimalpaFeria05.JPG',
  };
  const COMMONS = 'https://commons.wikimedia.org/wiki/';

  PRODUCTOS.forEach(p => {
    const archivo = encodeURIComponent(FOTOS[p.id]);
    p.img = COMMONS + 'Special:FilePath/' + archivo + '?width=640';
    p.credito = COMMONS + 'File:' + archivo;
    p.respaldo = 'img/' + p.id + '.svg';
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = { PRODUCTOS };
  else global.PRODUCTOS = PRODUCTOS;
})(this);
