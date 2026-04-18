
let audio: HTMLAudioElement | null = null;

export const ringNotify = {
  init() {
    if (!import.meta.client) return; // SSR koruması
    if (!audio) {
      audio = new Audio('/alert.mp3');
      audio.volume = 0.75;
      audio.loop = false;
    }
  },

  play() {
    if (!import.meta.client) return;
    this.init();
    if (!audio) return;

    audio.currentTime = 0;
    audio.play().then(() => {
    }).catch(err => {
      console.warn(
        'Ses çalma engellendi, kullanıcı etkileşimi gerekli olabilir.',
        err
      );
    });
  },

  stop() {
    if (!import.meta.client || !audio) return;
    audio.pause();
    audio.currentTime = 0;
  },
};
