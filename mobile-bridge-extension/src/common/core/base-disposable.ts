import * as vscode from 'vscode';

export abstract class BaseDisposable implements vscode.Disposable {
  private readonly disposables: vscode.Disposable[] = [];

  protected track<T extends vscode.Disposable>(disposable: T): T {
    this.disposables.push(disposable);
    return disposable;
  }

  protected trackFn(dispose: () => void): void {
    this.disposables.push({ dispose });
  }

  dispose(): void {
    while (this.disposables.length > 0) {
      const disposable = this.disposables.pop();
      try {
        disposable?.dispose();
      } catch {
        void 0;
      }
    }
  }
}
