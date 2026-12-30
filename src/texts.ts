const en = {
  file: 'File', quit: 'Quit', edit: 'Edit', view: 'View', reload: 'Reload', fullScreen: 'Full screen', larger: 'Larger', smaller: 'Smaller', usualSize: 'Usual size',
  notSaved: 'There are changes still being saved.', notSavedDetail: 'Wait a moment, or leave and lose the last ones.', wait: 'Wait', leave: 'Leave anyway',
  updated: 'A new version is ready', updatedDetail: 'It will be installed when you close Banda Pronta.',
};

const pt: typeof en = {
  file: 'Arquivo', quit: 'Sair', edit: 'Editar', view: 'Ver', reload: 'Recarregar', fullScreen: 'Tela cheia', larger: 'Aumentar', smaller: 'Diminuir', usualSize: 'Tamanho normal',
  notSaved: 'Ainda há alterações sendo salvas.', notSavedDetail: 'Espere um instante, ou saia e perca as últimas.', wait: 'Esperar', leave: 'Sair mesmo assim',
  updated: 'Tem versão nova pronta', updatedDetail: 'Ela será instalada quando você fechar o Banda Pronta.',
};

export const textsIn = (locale: string): typeof en => (locale.toLowerCase().startsWith('pt') ? pt : en);
