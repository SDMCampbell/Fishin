module.exports = {
  multipass: true,
  floatPrecision: 1,
  plugins: [
    { name: 'preset-default', params: { overrides: { cleanupIds: false, collapseGroups: false, removeViewBox: false, mergePaths: false, inlineStyles: false, minifyStyles: false, removeUnknownsAndDefaults: { keepRoleAttr: true } } } },
  ],
};
