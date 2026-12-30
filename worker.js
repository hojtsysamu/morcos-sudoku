/* Háttérszál: a feladványkészítés közben a felület nem akad meg. */
importScripts('engine.js');
onmessage = e => postMessage(Sudoku.generate(e.data));
