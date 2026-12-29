'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('skillport', {
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (patch) => ipcRenderer.invoke('settings:update', patch),
    reset: () => ipcRenderer.invoke('settings:reset'),
  },
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
    onMaximizedChange: (callback) => {
      const listener = (_event, value) => callback(Boolean(value));
      ipcRenderer.on('window:maximized-changed', listener);
      return () => ipcRenderer.removeListener('window:maximized-changed', listener);
    },
  },
  targets: {
    detect: () => ipcRenderer.invoke('targets:detect'),
  },
  catalog: {
    state: () => ipcRenderer.invoke('catalog:state'),
    checkTools: () => ipcRenderer.invoke('catalog:check-tools'),
    install: (payload) => ipcRenderer.invoke('catalog:install', payload),
    uninstall: (payload) => ipcRenderer.invoke('catalog:uninstall', payload),
    reveal: (payload) => ipcRenderer.invoke('catalog:reveal', payload),
    history: () => ipcRenderer.invoke('catalog:history'),
    rollback: (payload) => ipcRenderer.invoke('catalog:rollback', payload),
    diagnose: () => ipcRenderer.invoke('catalog:diagnose'),
    previewSkill: (spec) => ipcRenderer.invoke('catalog:preview-skill', spec),
    remoteState: () => ipcRenderer.invoke('catalog:remote-state'),
    refreshRemote: () => ipcRenderer.invoke('catalog:refresh-remote'),
    resetRemote: () => ipcRenderer.invoke('catalog:reset-remote'),
    onProgress: (callback) => {
      const listener = (_event, progress) => callback(progress);
      ipcRenderer.on('catalog:progress', listener);
      return () => ipcRenderer.removeListener('catalog:progress', listener);
    },
  },
  system: {
    info: () => ipcRenderer.invoke('system:info'),
    openDataFolder: () => ipcRenderer.invoke('system:open-data-folder'),
    copyText: (text) => ipcRenderer.invoke('system:copy-text', text),
    openExternal: (url) => ipcRenderer.invoke('system:open-external', url),
  },
});
