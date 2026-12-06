import { useLayoutEffect, useState } from "react";

// Sense maquetació (jsdom, a les proves), `clientWidth` és zero: llavors, la
// finestra. Zero voldria dir «mòbil», i la vista canvia de disposició
const readSize = (): number[] => [
  document.documentElement.clientWidth || window.innerWidth,
  document.documentElement.clientHeight || window.innerHeight,
];

const useWindowResize = () => {
  // Es mesura ja en el primer render: començar a zero feia pintar la vista
  // sencera amb la disposició del mòbil i tornar-la a muntar de seguida amb la
  // de l'escriptori, tots els pictogrames dues vegades
  const [size, setSize] = useState(readSize);

  useLayoutEffect(() => {
    const updateSize = () => {
      const [width, height] = readSize();
      setSize((current) =>
        current[0] === width && current[1] === height
          ? current
          : [width, height],
      );
    };
    window.addEventListener("resize", updateSize);
    updateSize();
    return () => window.removeEventListener("resize", updateSize);
  }, []);
  return size;
};

export default useWindowResize;
