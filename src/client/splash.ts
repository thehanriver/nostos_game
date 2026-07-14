import { context, requestExpandedMode } from '@devvit/web/client';

const greeting = document.getElementById('greeting');
const playButton = document.getElementById('play-button');

if (greeting) {
  greeting.textContent = `Ready, ${context.username ?? 'player'}?`;
}

playButton?.addEventListener('click', (event) => {
  requestExpandedMode(event, 'game');
});
