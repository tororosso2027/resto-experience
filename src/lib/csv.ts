// Lector de archivos CSV sencillo. Acepta separador coma o punto y coma (Excel en español
// suele usar punto y coma), comillas dobles y saltos de línea dentro de comillas.

export function detectarSeparador(primeraLinea: string): "," | ";" {
  const comas = (primeraLinea.match(/,/g) ?? []).length;
  const puntos = (primeraLinea.match(/;/g) ?? []).length;
  return puntos > comas ? ";" : ",";
}

export function leerCsv(texto: string): string[][] {
  const limpio = texto.replace(/^﻿/, "");
  const sep = detectarSeparador(limpio.split(/\r?\n/, 1)[0] ?? "");
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = "";
  let enComillas = false;
  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];
    if (enComillas) {
      if (c === '"') {
        if (limpio[i + 1] === '"') {
          celda += '"';
          i++;
        } else enComillas = false;
      } else celda += c;
    } else if (c === '"') enComillas = true;
    else if (c === sep) {
      fila.push(celda);
      celda = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && limpio[i + 1] === "\n") i++;
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = "";
    } else celda += c;
  }
  if (celda !== "" || fila.length) {
    fila.push(celda);
    filas.push(fila);
  }
  return filas.filter((f) => f.some((v) => v.trim() !== ""));
}

/** Lee el archivo como UTF-8; si trae caracteres inválidos (Excel antiguo), lo lee como Windows-1252. */
export async function textoDeArchivo(archivo: File): Promise<string> {
  const bytes = await archivo.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}
