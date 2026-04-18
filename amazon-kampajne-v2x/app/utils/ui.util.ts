/**
 * 
 *@uses animateField('.my-element', 'bounce');
* or
* @uses animateField('.my-element', 'bounce').then((message) => {
* Do something after the animation
* });
*/
export const animateField = (elId: string, animation: string = 'shakeY', prefix = 'animate__') =>
  new Promise((resolve, reject) => {
    const animationName = `${prefix}${animation}`;
    const node = document.querySelector(elId);
    if (!node) return
    node.classList.add(`${prefix}animated`, animationName);
    // When the animation ends, we clean the classes and resolve the Promise
    function handleAnimationEnd(event: Event) {
      event.stopPropagation();
      if (!node) return
      node.classList.remove(`${prefix}animated`, animationName);
      resolve('Animation ended');
    }
    node.addEventListener('animationend', handleAnimationEnd, { once: true });
  });


