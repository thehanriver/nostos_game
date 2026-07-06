import * as Phaser from 'phaser';

export abstract class ResponsiveScene extends Phaser.Scene {
  protected startResponsiveLayout(): void {
    this.refreshLayout();

    this.scale.on('resize', this.refreshLayout, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.refreshLayout, this);
    });
  }

  protected bindKeyDown(
    key: string,
    callback: () => void,
    context: unknown = this
  ): void {
    this.input.keyboard!.on(key, callback, context);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off(key, callback, context);
    });
  }

  protected abstract refreshLayout(): void;
}
