// A selected camera move stays pending until the matching frame renders.
export function createViewLatch(){let requested=0,rendered=0;return {request(){return ++requested;},pending(){return rendered!==requested;},confirm(revision,error){if(revision===requested&&Number.isFinite(error)&&error<=.02)rendered=revision;return rendered;},snapshot(){return {requested,rendered};}};}
