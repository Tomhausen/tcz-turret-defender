namespace game {

    let paused = false

    export function openPocketDimension() {
        if (paused) {return}
        let img = image.screenImage().clone();
        game.pushScene();
        paused = true;
        scene.setBackgroundImage(img);
    }

    export function closePocketDimension() {
        if (!paused) {return}
        game.popScene();
        paused = false;
    }

    export function pauseAndRun(handler: () => void, runHandlerContinuously: boolean) {
        pauseUntil( (): boolean => {
            return !paused;
        })
        if (runHandlerContinuously) {
            timer.background(() => {
                game.onUpdate(handler);
            })
        }
        else {
            timer.background(handler);
        }
    }

    export function unpause() {
        paused = false;
    }

}