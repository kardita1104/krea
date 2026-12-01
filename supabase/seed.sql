-- KREA · datos iniciales (servicios + plantillas de muestra en borrador)
insert into public.services (slug, name, description, icon, sort_order) values
  ('logotipo',         'Diseño de logotipo',            'Un logo con sabor propio, pensado para tu fachada, empaques y redes.', 'pen-tool', 1),
  ('identidad-visual', 'Identidad visual',              'Colores, tipografías y elementos que hacen tu marca reconocible.', 'palette', 2),
  ('manual-marca',     'Manual de marca',               'Las reglas de tu marca para que todo se vea coherente siempre.', 'book-open', 3),
  ('menus',            'Menús físicos y digitales',     'Cartas que abren el apetito: claras, bonitas y fáciles de leer.', 'utensils', 4),
  ('menu-qr',          'Menús QR',                      'Tu carta en el celular del cliente, lista para escanear en la mesa.', 'qr-code', 5),
  ('redes-sociales',   'Piezas para redes sociales',    'Posts e historias que hacen que la gente quiera pedir ya.', 'instagram', 6),
  ('flyers',           'Flyers y publicidad',           'Volantes y avisos impresos o digitales que se hacen notar.', 'megaphone', 7),
  ('promociones',      'Promociones y lanzamientos',    'Campañas para nuevos productos, combos y temporadas.', 'rocket', 8),
  ('domicilios',       'Piezas para domicilios',        'Stickers, empaques y tarjetas para que tu pedido llegue con marca.', 'bike', 9),
  ('carta-bebidas',    'Cartas de bebidas',             'Cartas de cócteles, cafés y bebidas con personalidad.', 'wine', 10)
on conflict (slug) do nothing;
