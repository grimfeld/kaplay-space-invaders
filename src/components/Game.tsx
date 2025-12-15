import { useEffect, useRef } from "react";
import kaplay from "kaplay";

type PlayerSpriteState = "idle" | "moving";
type StarColor = "blue" | "green" | "purple" | "yellow";

const Game = () => {
  const gameContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gameContainerRef.current) return;

    const runId = "aliens-missing-pre2";

    const canvas = document.createElement("canvas");
    gameContainerRef.current.appendChild(canvas);

    const params = {
      canvas: {
        width: 375,
        height: 667,
        background: [0, 0, 0] as [number, number, number]
      },
      background: {
        staticBg: {
          name: "static-bg",
          url: "/static-bg.png",
          width: 256,
          height: 640
        },
        earth: {
          name: "earth",
          url: "/earth.png",
          width: 256,
          height: 44
        },
        moon: {
          name: "moon",
          url: "/moon-tile.png",
          width: 64,
          height: 64
        },
        stars: {
          colors: ["blue", "green", "purple", "yellow"] as StarColor[],
          twinkling: {
            filePrefix: "twinkling-star",
            frameSize: 9,
            frames: 24,
            animName: "twinkle",
            speed: 8,
            speedVariance: 0.35
          },
          pulsing: {
            filePrefix: "pulsing-star",
            frameSize: 9,
            frames: 24,
            animName: "pulse",
            speed: 6,
            speedVariance: 0.3
          },
          exploding: {
            filePrefix: "exploding-star",
            frameSize: 15,
            frames: 24,
            animName: "explode",
            speed: 18,
            speedVariance: 0.25
          },
          shooting: {
            name: "shooting-star",
            url: "/Shooting-star.png",
            frameWidth: 36,
            frameHeight: 33,
            frames: 8,
            animName: "shoot",
            speed: 14
          },
          // Tunables
          twinklingStarCount: 6,
          pulsingStarCount: 6,
          staticStarCount: 90,
          starScale: 2,
          gridCellSizePx: 64,
          staticStarSizeRange: [1, 2] as [number, number],
          animatedStarStartDelayRange: [0, 2.25] as [number, number],
          shootingStarIntervalRange: [1.2, 3.2] as [number, number],
          explodingStarIntervalRange: [0.9, 2.0] as [number, number]
        }
      },
      touchControls: {
        buttonSize: 64,
        buttonPadding: 20,
        shootButtonSize: 64,
        sprites: {
          left: { name: "ui-left", url: "/Button-left.png" },
          right: { name: "ui-right", url: "/Button-right.png" },
          fire: { name: "ui-fire", url: "/fire-button.png" }
        }
      },
      player: {
        width: 40,
        height: 40,
        speed: 300,
        bulletSpeed: 500,
        bulletSprite: {
          name: "playerBullet",
          url: "/player-bullet.png",
          scale: 1
        },
        lives: 3,
        spawnOffset: 40,
        hitRecoveryDelay: 0.5,
        spriteSheets: {
          idle: {
            name: "playerIdle",
            url: "/ship-idle.png",
            sliceX: 4,
            sliceY: 1,
            frames: 4,
            frameWidth: 40,
            frameHeight: 40,
            animSpeed: 8
          },
          moving: {
            name: "playerMoving",
            url: "/ship-moving.png",
            sliceX: 4,
            sliceY: 1,
            frames: 4,
            frameWidth: 40,
            frameHeight: 40,
            animSpeed: 8
          }
        }
      },
      enemy: {
        rows: 4,
        cols: 8,
        spacing: 40,
        startY: 60,
        size: 24,
        dropDistance: 15,
        horizontalPadding: 20,
        speed: 50,
        spriteSheet: {
          name: "alienFleet",
          url: "/alien-1-idle.png",
          sliceX: 24,
          sliceY: 1,
          defaultAnim: "march",
          frames: 24,
          frameWidth: 32,
          frameHeight: 32,
          animSpeed: 12,
          animStartDelayRange: [0, 0.8],
          animSpeedVariance: 0.25
        },
        deathSpriteSheet: {
          name: "alienDeath",
          url: "/alien-1-death.png",
          sliceX: 3,
          sliceY: 1,
          animName: "death",
          frames: 3,
          frameWidth: 32,
          frameHeight: 32,
          animSpeed: 14
        }
      },
      enemyFire: {
        interval: 1.5,
        bulletSpeed: 250
      }
    };

    const k = kaplay({
      width: params.canvas.width,
      height: params.canvas.height,
      canvas,
      background: params.canvas.background
    });

    let cancelled = false;

    const initGame = async () => {
      // #region agent log
      fetch(
        "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: "src/components/Game.tsx:initGame",
            message: "initGame start",
            data: {
              cancelled,
              containerCanvasCount:
                gameContainerRef.current?.querySelectorAll("canvas").length ??
                null,
              canvasIsConnected: canvas.isConnected,
              enemySpriteUrl: params.enemy.spriteSheet.url,
              enemyRows: params.enemy.rows,
              enemyCols: params.enemy.cols
            },
            timestamp: Date.now(),
            sessionId: "debug-session",
            runId,
            hypothesisId: "H3"
          })
        }
      ).catch(() => {});
      // #endregion

      const showLoadError = (msg: string) => {
        k.add([
          k.text(msg, { size: 24 }),
          k.pos(k.width() / 2, k.height() / 2),
          k.anchor("center"),
          k.color(255, 0, 0),
          "ui"
        ]);
      };

      try {
        const starColorFiles = params.background.stars.colors.flatMap(
          (color) => [
            `${params.background.stars.twinkling.filePrefix}-${color}.png`,
            `${params.background.stars.pulsing.filePrefix}-${color}.png`,
            `${params.background.stars.exploding.filePrefix}-${color}.png`
          ]
        );

        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              location: "src/components/Game.tsx:assetLoad",
              message: "starting asset load",
              data: {
                starSheets: starColorFiles.length,
                hasEnemySpriteUrl: !!params.enemy.spriteSheet.url
              },
              timestamp: Date.now(),
              sessionId: "debug-session",
              runId,
              hypothesisId: "H1"
            })
          }
        ).catch(() => {});
        // #endregion

        await Promise.all([
          k.loadSprite(
            params.touchControls.sprites.left.name,
            params.touchControls.sprites.left.url
          ),
          k.loadSprite(
            params.touchControls.sprites.right.name,
            params.touchControls.sprites.right.url
          ),
          k.loadSprite(
            params.touchControls.sprites.fire.name,
            params.touchControls.sprites.fire.url
          ),
          k.loadSprite(
            params.background.staticBg.name,
            params.background.staticBg.url
          ),
          k.loadSprite(
            params.background.earth.name,
            params.background.earth.url
          ),
          k.loadSprite(params.background.moon.name, params.background.moon.url),
          ...starColorFiles.map((file) => {
            const isTwinkling = file.startsWith(
              `${params.background.stars.twinkling.filePrefix}-`
            );
            const isPulsing = file.startsWith(
              `${params.background.stars.pulsing.filePrefix}-`
            );

            const kind = isTwinkling
              ? params.background.stars.twinkling
              : isPulsing
              ? params.background.stars.pulsing
              : params.background.stars.exploding;

            const spriteName = file.replace(/\.png$/, "");

            return k.loadSprite(spriteName, `/${file}`, {
              sliceX: kind.frames,
              sliceY: 1,
              anims: {
                [kind.animName]: {
                  from: 0,
                  to: kind.frames - 1,
                  speed: kind.speed,
                  loop: true
                }
              }
            });
          }),
          k.loadSprite(
            params.background.stars.shooting.name,
            params.background.stars.shooting.url,
            {
              sliceX: params.background.stars.shooting.frames,
              sliceY: 1,
              anims: {
                [params.background.stars.shooting.animName]: {
                  from: 0,
                  to: params.background.stars.shooting.frames - 1,
                  speed: params.background.stars.shooting.speed,
                  loop: true
                }
              }
            }
          ),
          k.loadSprite(
            params.player.spriteSheets.idle.name,
            params.player.spriteSheets.idle.url,
            {
              sliceX: params.player.spriteSheets.idle.sliceX,
              sliceY: params.player.spriteSheets.idle.sliceY,
              anims: {
                idle: {
                  from: 0,
                  to: params.player.spriteSheets.idle.frames - 1,
                  speed: params.player.spriteSheets.idle.animSpeed,
                  loop: true
                }
              }
            }
          ),
          k.loadSprite(
            params.player.spriteSheets.moving.name,
            params.player.spriteSheets.moving.url,
            {
              sliceX: params.player.spriteSheets.moving.sliceX,
              sliceY: params.player.spriteSheets.moving.sliceY,
              anims: {
                moving: {
                  from: 0,
                  to: params.player.spriteSheets.moving.frames - 1,
                  speed: params.player.spriteSheets.moving.animSpeed,
                  loop: true
                }
              }
            }
          ),
          k.loadSprite(
            params.player.bulletSprite.name,
            params.player.bulletSprite.url
          ),
          k.loadSprite(
            params.enemy.spriteSheet.name,
            params.enemy.spriteSheet.url,
            {
              sliceX: params.enemy.spriteSheet.sliceX,
              sliceY: params.enemy.spriteSheet.sliceY,
              anims: {
                [params.enemy.spriteSheet.defaultAnim]: {
                  from: 0,
                  to: params.enemy.spriteSheet.frames - 1,
                  speed: params.enemy.spriteSheet.animSpeed,
                  loop: true
                }
              }
            }
          ),
          k.loadSprite(
            params.enemy.deathSpriteSheet.name,
            params.enemy.deathSpriteSheet.url,
            {
              sliceX: params.enemy.deathSpriteSheet.sliceX,
              sliceY: params.enemy.deathSpriteSheet.sliceY,
              anims: {
                [params.enemy.deathSpriteSheet.animName]: {
                  from: 0,
                  to: params.enemy.deathSpriteSheet.frames - 1,
                  speed: params.enemy.deathSpriteSheet.animSpeed,
                  loop: false
                }
              }
            }
          )
        ]);

        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              location: "src/components/Game.tsx:assetLoad",
              message: "asset load succeeded",
              data: { cancelled },
              timestamp: Date.now(),
              sessionId: "debug-session",
              runId,
              hypothesisId: "H1"
            })
          }
        ).catch(() => {});
        // #endregion
      } catch (err) {
        console.error("Failed to load assets", err);
        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              location: "src/components/Game.tsx:assetLoad",
              message: "asset load failed",
              data: {
                cancelled,
                error:
                  err instanceof Error
                    ? { name: err.name, message: err.message }
                    : String(err)
              },
              timestamp: Date.now(),
              sessionId: "debug-session",
              runId,
              hypothesisId: "H1"
            })
          }
        ).catch(() => {});
        // #endregion
        if (!cancelled) {
          showLoadError("Failed to load assets. Please refresh.");
        }
        return;
      }

      if (cancelled) {
        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              location: "src/components/Game.tsx:initGame",
              message: "cancelled after asset load; aborting init",
              data: {},
              timestamp: Date.now(),
              sessionId: "debug-session",
              runId,
              hypothesisId: "H3"
            })
          }
        ).catch(() => {});
        // #endregion
        return;
      }

      const playerSpriteSheets = params.player.spriteSheets;
      const baseSpriteWidth = params.player.spriteSheets.idle.frameWidth;
      const baseSpriteHeight = params.player.spriteSheets.idle.frameHeight;
      const playerSpriteScale = baseSpriteWidth
        ? params.player.width / baseSpriteWidth
        : 1;
      const scaledWidth = baseSpriteWidth * playerSpriteScale;
      const scaledHeight = baseSpriteHeight * playerSpriteScale;
      const playerHalfWidth = scaledWidth / 2;
      const playerHalfHeight = scaledHeight / 2;
      const enemySpriteScale =
        params.enemy.size / params.enemy.spriteSheet.frameWidth;

      let enemyDirection = 1;
      let pendingDrop = false;
      let gameOver = false;
      let lives = params.player.lives;
      let spriteLocked = false;

      // ------------------------------
      // Background layer
      // ------------------------------
      const bgScale = Math.max(
        k.width() / params.background.staticBg.width,
        k.height() / params.background.staticBg.height
      );

      const earthScale = k.width() / params.background.earth.width;
      const earthHeightScaled = params.background.earth.height * earthScale;

      // Static background
      k.add([
        k.sprite(params.background.staticBg.name),
        k.pos(k.width() / 2, k.height() / 2),
        k.anchor("center"),
        k.scale(bgScale),
        k.fixed(),
        k.z(-1000),
        "bg"
      ]);

      // Star placement grid (64x64) to avoid clustering
      const starMaxY = Math.max(0, k.height() - earthHeightScaled);
      const grid = {
        cell: params.background.stars.gridCellSizePx,
        pad: 8
      };

      const buildGridPositions = () => {
        const out: { x: number; y: number }[] = [];
        const cell = grid.cell;

        const cols = Math.max(1, Math.floor((k.width() - 1) / cell) + 1);
        const rows = Math.max(1, Math.floor((starMaxY - 1) / cell) + 1);

        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const x = col * cell + cell / 2;
            const y = row * cell + cell / 2;

            // Skip positions that would land below the star zone.
            if (y > starMaxY - grid.pad) continue;

            out.push({
              x: k.clamp(x, grid.pad, k.width() - grid.pad),
              y: k.clamp(y, grid.pad, starMaxY - grid.pad)
            });
          }
        }
        return out;
      };

      const shuffleInPlace = <T,>(arr: T[]) => {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(k.rand(0, i + 1));
          const tmp = arr[i];
          arr[i] = arr[j]!;
          arr[j] = tmp!;
        }
        return arr;
      };

      const allGridPositions = buildGridPositions();
      const gridPool = shuffleInPlace([...allGridPositions]);

      const jitterGridPos = (pos: { x: number; y: number }) => {
        const half = grid.cell / 2;
        const maxJitter = Math.max(0, half - grid.pad);
        const jx = k.rand(-maxJitter, maxJitter);
        const jy = k.rand(-maxJitter, maxJitter);
        return {
          x: k.clamp(pos.x + jx, grid.pad, k.width() - grid.pad),
          y: k.clamp(pos.y + jy, grid.pad, starMaxY - grid.pad)
        };
      };

      const takeGridPos = () => {
        const pos = gridPool.pop();
        if (pos) return jitterGridPos(pos);
        // Fallback (should be rare unless counts exceed grid cells)
        return {
          x: k.rand(grid.pad, k.width() - grid.pad),
          y: k.rand(grid.pad, Math.max(grid.pad, starMaxY - grid.pad))
        };
      };

      const pickGridPos = () => {
        if (allGridPositions.length === 0) return takeGridPos();
        return jitterGridPos(
          allGridPositions[Math.floor(k.rand(0, allGridPositions.length))]!
        );
      };

      // Random static stars (cheap fill) - placed on grid to avoid clustering
      const staticColors: Record<StarColor, [number, number, number]> = {
        blue: [90, 175, 255],
        green: [130, 255, 190],
        purple: [205, 140, 255],
        yellow: [255, 235, 150]
      };

      // Reserve grid cells for animated stars so static stars don't consume them all.
      const reservedForAnimated =
        params.background.stars.twinklingStarCount +
        params.background.stars.pulsingStarCount;
      const availableForStatic = Math.max(
        0,
        gridPool.length - reservedForAnimated
      );
      const staticCount = Math.min(
        params.background.stars.staticStarCount,
        availableForStatic
      );

      for (let i = 0; i < staticCount; i++) {
        const color =
          params.background.stars.colors[
            Math.floor(Math.random() * params.background.stars.colors.length)
          ];
        const [r, g, b] = staticColors[color];
        const size = k.rand(
          params.background.stars.staticStarSizeRange[0],
          params.background.stars.staticStarSizeRange[1]
        );
        const pos = takeGridPos();

        k.add([
          k.rect(size, size),
          k.pos(pos.x, pos.y),
          k.anchor("center"),
          k.color(r, g, b),
          k.opacity(k.rand(0.5, 0.95)),
          k.fixed(),
          k.z(-950),
          "bg",
          "bgStarStatic"
        ]);
      }

      // Animated stars (twinkle + pulse), desynced via random delay + speed variance
      const getStarSpriteName = (prefix: string, color: StarColor) =>
        `${prefix}-${color}`;

      const spawnAnimatedStar = (
        kind:
          | typeof params.background.stars.twinkling
          | typeof params.background.stars.pulsing,
        color: StarColor,
        pos: { x: number; y: number }
      ) => {
        const star = k.add([
          k.sprite(getStarSpriteName(kind.filePrefix, color)),
          k.pos(pos.x, pos.y),
          k.anchor("center"),
          k.scale(params.background.stars.starScale),
          k.opacity(k.rand(0.65, 1)),
          k.fixed(),
          k.z(-900),
          "bg",
          "bgStarAnimated"
        ]);

        const [delayMin, delayMax] =
          params.background.stars.animatedStarStartDelayRange;
        const delay = k.rand(delayMin, delayMax);
        const variance = kind.speedVariance ?? 0;
        const speedFactor = 1 + k.rand(-variance, variance);

        // Force frame de-sync even if delay happens to match.
        star.frame = Math.floor(k.rand(0, kind.frames));

        k.wait(delay, () => {
          if (!star.exists()) return;
          star.play(kind.animName, {
            loop: true,
            speed: kind.speed * speedFactor
          });
        });
      };

      // Ensure all 4 colors appear even with low counts by round-robin selection.
      const colors = params.background.stars.colors;
      for (let i = 0; i < params.background.stars.twinklingStarCount; i++) {
        const color = colors[i % colors.length];
        spawnAnimatedStar(
          params.background.stars.twinkling,
          color,
          takeGridPos()
        );
      }
      for (let i = 0; i < params.background.stars.pulsingStarCount; i++) {
        const color = colors[(i + 2) % colors.length];
        spawnAnimatedStar(
          params.background.stars.pulsing,
          color,
          takeGridPos()
        );
      }

      const spawnExplodingStar = () => {
        const color =
          params.background.stars.colors[
            Math.floor(Math.random() * params.background.stars.colors.length)
          ];
        const kind = params.background.stars.exploding;
        const variance = kind.speedVariance ?? 0;
        const speedFactor = 1 + k.rand(-variance, variance);
        const speed = kind.speed * speedFactor;
        const pos = pickGridPos();

        const star = k.add([
          k.sprite(getStarSpriteName(kind.filePrefix, color)),
          k.pos(pos.x, pos.y),
          k.anchor("center"),
          k.scale(params.background.stars.starScale),
          k.opacity(k.rand(0.75, 1)),
          k.fixed(),
          k.z(-880),
          "bg",
          "bgStarExplode"
        ]);

        // Start from frame 0 so the full explosion is visible.
        star.frame = 0;

        star.play(kind.animName, { loop: false, speed });

        // If Kaplay doesn't expose an anim-end event, time it out safely.
        const durationSec = kind.frames / Math.max(1, speed);
        k.wait(durationSec + 0.05, () => {
          if (star.exists()) k.destroy(star);
        });
      };

      const scheduleExplodingStar = () => {
        const [min, max] = params.background.stars.explodingStarIntervalRange;
        const delay = k.rand(min, max);
        k.wait(delay, () => {
          if (gameOver) return;
          spawnExplodingStar();
          scheduleExplodingStar();
        });
      };
      // Kick off quickly so you see them right away.
      k.wait(0.35, () => {
        if (!gameOver) spawnExplodingStar();
      });
      scheduleExplodingStar();

      const spawnShootingStar = () => {
        const pos = pickGridPos();

        const star = k.add([
          k.sprite(params.background.stars.shooting.name, {
            anim: params.background.stars.shooting.animName
          }),
          k.pos(pos.x, pos.y),
          k.anchor("center"),
          k.scale(params.background.stars.starScale),
          k.opacity(k.rand(0.8, 1)),
          k.fixed(),
          k.z(-870),
          "bg",
          "bgShootingStar"
        ]);

        star.play(params.background.stars.shooting.animName, {
          loop: false,
          speed: params.background.stars.shooting.speed
        });

        const durationSec =
          params.background.stars.shooting.frames /
          Math.max(1, params.background.stars.shooting.speed);
        k.wait(durationSec + 0.05, () => {
          if (star.exists()) k.destroy(star);
        });
      };

      const scheduleShootingStar = () => {
        const [min, max] = params.background.stars.shootingStarIntervalRange;
        const delay = k.rand(min, max);
        k.wait(delay, () => {
          if (gameOver) return;
          spawnShootingStar();
          scheduleShootingStar();
        });
      };
      scheduleShootingStar();

      // Moon (left side)
      const moonScale = 2 * (k.width() / 375);
      k.add([
        k.sprite(params.background.moon.name),
        k.pos(55, 125),
        k.anchor("center"),
        k.scale(moonScale),
        k.fixed(),
        k.z(-860),
        "bg",
        "moon"
      ]);

      // Earth (fixed at bottom)
      k.add([
        k.sprite(params.background.earth.name),
        k.pos(k.width() / 2, k.height()),
        k.anchor("bot"),
        k.scale(earthScale),
        k.fixed(),
        k.z(-850),
        "bg",
        "earth"
      ]);

      const playerSpawnPos = k.vec2(
        k.width() / 2,
        k.height() - (params.player.spawnOffset + playerHalfHeight)
      );

      const player = k.add([
        k.sprite(playerSpriteSheets.idle.name, { anim: "idle" }),
        k.pos(playerSpawnPos.x, playerSpawnPos.y),
        k.anchor("center"),
        k.scale(playerSpriteScale),
        k.area(),
        "player"
      ]);
      let currentPlayerState: PlayerSpriteState = "idle";

      const applySprite = (state: PlayerSpriteState) => {
        const spriteName = playerSpriteSheets[state].name;
        const animName = state;
        player.use(k.sprite(spriteName, { anim: animName }));
        currentPlayerState = state;
      };

      const setPlayerState = (
        state: PlayerSpriteState,
        options: { force?: boolean } = {}
      ) => {
        const { force = false } = options;
        if (!force) {
          if (spriteLocked) return;
          if (currentPlayerState === state) return;
        }
        applySprite(state);
      };

      const isMovingHorizontally = () =>
        k.isKeyDown("left") || k.isKeyDown("right");

      const updateSpriteFromMovement = () => {
        if (spriteLocked || gameOver) return;
        if (isMovingHorizontally()) {
          setPlayerState("moving");
        } else {
          setPlayerState("idle");
        }
      };

      setPlayerState("idle", { force: true });

      const livesLabel = k.add([
        k.text(`Lives: ${lives}`, { size: 20 }),
        k.pos(15, 15),
        k.fixed(),
        k.color(255, 255, 255),
        "ui"
      ]);

      const updateLivesLabel = () => {
        livesLabel.text = `Lives: ${Math.max(lives, 0)}`;
      };

      const showCenteredText = (
        label: string,
        color: [number, number, number]
      ) =>
        k.add([
          k.text(label, { size: 48 }),
          k.pos(k.width() / 2, k.height() / 2),
          k.anchor("center"),
          k.color(...color)
        ]);

      const triggerGameOver = (message = "GAME OVER") => {
        if (gameOver) return;
        gameOver = true;
        spriteLocked = true;
        showCenteredText(message, [255, 0, 0]);
      };

      const triggerWin = () => {
        if (gameOver) return;
        gameOver = true;
        spriteLocked = true;
        setPlayerState("idle", { force: true });
        showCenteredText("YOU WIN!", [0, 255, 0]);
      };

      const resetPlayerPosition = () => {
        player.pos = k.vec2(playerSpawnPos.x, playerSpawnPos.y);
      };

      const handlePlayerHit = (forceGameOver = false) => {
        if (gameOver) return;

        spriteLocked = true;

        if (forceGameOver) {
          lives = 0;
        } else {
          lives -= 1;
        }

        updateLivesLabel();

        if (lives <= 0) {
          triggerGameOver();
          return;
        }

        resetPlayerPosition();

        k.wait(params.player.hitRecoveryDelay, () => {
          if (gameOver) return;
          spriteLocked = false;
          updateSpriteFromMovement();
        });
      };

      // Keyboard controls (still work alongside touch)
      k.onKeyDown("left", () => {
        if (gameOver) return;
        // Movement handled in onUpdate
        updateSpriteFromMovement();
      });

      k.onKeyDown("right", () => {
        if (gameOver) return;
        // Movement handled in onUpdate
        updateSpriteFromMovement();
      });

      k.onKeyRelease("left", updateSpriteFromMovement);
      k.onKeyRelease("right", updateSpriteFromMovement);

      const shootBullet = () => {
        if (gameOver) return;
        k.add([
          k.sprite(params.player.bulletSprite.name),
          k.scale(params.player.bulletSprite.scale),
          k.anchor("center"),
          k.pos(player.pos.x, player.pos.y - playerHalfHeight),
          k.area(),
          k.move(k.UP, params.player.bulletSpeed),
          k.offscreen({ destroy: true }),
          "bullet"
        ]);
      };

      k.onKeyPress("space", shootBullet);

      // Touch controls
      let touchLeft = false;
      let touchRight = false;

      const buttonY =
        k.height() -
        params.touchControls.buttonPadding -
        params.touchControls.buttonSize / 2;
      const leftButtonX =
        params.touchControls.buttonPadding +
        params.touchControls.buttonSize / 2;
      const rightButtonX = leftButtonX + params.touchControls.buttonSize + 20;
      const shootButtonX =
        k.width() -
        params.touchControls.buttonPadding -
        params.touchControls.shootButtonSize / 2;

      // Left button
      const leftButton = k.add([
        k.sprite(params.touchControls.sprites.left.name),
        k.pos(leftButtonX, buttonY),
        k.anchor("center"),
        k.scale(params.touchControls.buttonSize / 64),
        k.fixed(),
        k.area(),
        k.opacity(0.5),
        "touchButton",
        "leftButton"
      ]);

      // Right button
      const rightButton = k.add([
        k.sprite(params.touchControls.sprites.right.name),
        k.pos(rightButtonX, buttonY),
        k.anchor("center"),
        k.scale(params.touchControls.buttonSize / 64),
        k.fixed(),
        k.area(),
        k.opacity(0.5),
        "touchButton",
        "rightButton"
      ]);

      // Shoot button
      const shootButton = k.add([
        k.sprite(params.touchControls.sprites.fire.name),
        k.pos(shootButtonX, buttonY),
        k.anchor("center"),
        k.scale(params.touchControls.shootButtonSize / 64),
        k.fixed(),
        k.area(),
        k.opacity(0.5),
        "touchButton",
        "shootButton"
      ]);

      // Touch event handlers
      leftButton.onClick(() => {
        touchLeft = true;
      });

      rightButton.onClick(() => {
        touchRight = true;
      });

      shootButton.onClick(() => {
        shootBullet();
      });

      // Handle touch events using mouse/touch click handlers
      leftButton.onClick(() => {
        touchLeft = true;
        leftButton.opacity = 0.8;
      });

      rightButton.onClick(() => {
        touchRight = true;
        rightButton.opacity = 0.8;
      });

      shootButton.onClick(() => {
        shootBullet();
        shootButton.opacity = 0.8;
        k.wait(0.1, () => {
          if (shootButton.exists()) shootButton.opacity = 0.5;
        });
      });

      // Handle button release using mouse up
      k.onMouseRelease(() => {
        touchLeft = false;
        touchRight = false;
        if (leftButton.exists()) leftButton.opacity = 0.5;
        if (rightButton.exists()) rightButton.opacity = 0.5;
        updateSpriteFromMovement();
      });

      // Touch movement will be handled in the main onUpdate loop

      const debugEnemySample: any[] = [];
      for (let row = 0; row < params.enemy.rows; row++) {
        for (let col = 0; col < params.enemy.cols; col++) {
          const enemy = k.add([
            k.sprite(params.enemy.spriteSheet.name, {
              anim: params.enemy.spriteSheet.defaultAnim
            }),
            k.pos(
              col * params.enemy.spacing + 30,
              row * params.enemy.spacing + params.enemy.startY
            ),
            k.scale(enemySpriteScale),
            k.area(),
            "enemy"
          ]);
          if (debugEnemySample.length < 3) debugEnemySample.push(enemy);

          const [delayMin, delayMax] = params.enemy.spriteSheet
            .animStartDelayRange ?? [0, 0];
          const delay = k.rand(delayMin, delayMax);
          const variance = params.enemy.spriteSheet.animSpeedVariance ?? 0;
          const speedFactor = 1 + k.rand(-variance, variance);

          // Start animation immediately, but with random delay and speed variance
          k.wait(delay, () => {
            if (!enemy.exists()) return;
            enemy.play(params.enemy.spriteSheet.defaultAnim, {
              loop: true,
              speed: params.enemy.spriteSheet.animSpeed * speedFactor
            });
          });
        }
      }

      // #region agent log
      fetch(
        "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: "src/components/Game.tsx:spawnEnemies",
            message: "enemies spawned",
            data: {
              enemyCount: k.get("enemy").length,
              sample: debugEnemySample.map((e) => ({
                exists: !!e?.exists?.(),
                pos: e?.pos ? { x: e.pos.x, y: e.pos.y } : null,
                z: (e as any)?.z
              }))
            },
            timestamp: Date.now(),
            sessionId: "debug-session",
            runId,
            hypothesisId: "H2"
          })
        }
      ).catch(() => {});
      // #endregion

      k.wait(1.0, () => {
        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              location: "src/components/Game.tsx:spawnEnemies",
              message: "enemy count after 1s",
              data: { enemyCount: k.get("enemy").length, gameOver },
              timestamp: Date.now(),
              sessionId: "debug-session",
              runId,
              hypothesisId: "H2"
            })
          }
        ).catch(() => {});
        // #endregion
      });

      k.loop(params.enemyFire.interval, () => {
        if (gameOver) return;

        const enemies = k.get("enemy");
        if (enemies.length === 0) return;

        const shooter = enemies[Math.floor(Math.random() * enemies.length)];
        if (!shooter) return;

        k.add([
          k.rect(4, 12),
          k.pos(
            shooter.pos.x + params.enemy.size / 2 - 2,
            shooter.pos.y + params.enemy.size
          ),
          k.area(),
          k.color(255, 165, 0),
          k.move(k.DOWN, params.enemyFire.bulletSpeed),
          k.offscreen({ destroy: true }),
          "enemyBullet"
        ]);
      });

      k.onUpdate(() => {
        if (gameOver) return;

        // Handle touch movement
        if (touchLeft || k.isKeyDown("left")) {
          player.move(-params.player.speed, 0);
          if (player.pos.x < playerHalfWidth) {
            player.pos.x = playerHalfWidth;
          }
          updateSpriteFromMovement();
        }

        if (touchRight || k.isKeyDown("right")) {
          player.move(params.player.speed, 0);
          const maxX = k.width() - playerHalfWidth;
          if (player.pos.x > maxX) {
            player.pos.x = maxX;
          }
          updateSpriteFromMovement();
        }

        const enemies = k.get("enemy");
        if (enemies.length === 0) {
          return;
        }

        if (pendingDrop) {
          enemies.forEach((enemy: any) => {
            enemy.pos.y += params.enemy.dropDistance;
          });
          pendingDrop = false;
        }

        enemies.forEach((enemy: any) => {
          enemy.move(params.enemy.speed * enemyDirection, 0);
        });

        let minX = Infinity;
        let maxX = -Infinity;

        enemies.forEach((enemy: any) => {
          if (enemy.pos.x < minX) minX = enemy.pos.x;
          const enemyRight = enemy.pos.x + params.enemy.size;
          if (enemyRight > maxX) maxX = enemyRight;

          const enemyBottom = enemy.pos.y + params.enemy.size;
          const playerTop = player.pos.y - playerHalfHeight;
          if (!gameOver && enemyBottom >= playerTop) {
            handlePlayerHit(true);
          }
        });

        const reachedLeftEdge =
          enemyDirection === -1 && minX <= params.enemy.horizontalPadding;
        const reachedRightEdge =
          enemyDirection === 1 &&
          maxX >= k.width() - params.enemy.horizontalPadding;

        if (reachedLeftEdge || reachedRightEdge) {
          enemyDirection *= -1;
          pendingDrop = true;
        }
      });

      k.onCollide("bullet", "enemy", (bullet: any, enemy: any) => {
        const deathPos = enemy?.pos ? k.vec2(enemy.pos.x, enemy.pos.y) : null;
        k.destroy(bullet);
        k.destroy(enemy);

        if (deathPos) {
          const death = k.add([
            k.sprite(params.enemy.deathSpriteSheet.name, {
              anim: params.enemy.deathSpriteSheet.animName
            }),
            k.pos(deathPos.x, deathPos.y),
            k.scale(enemySpriteScale),
            "enemyDeath"
          ]);

          death.play(params.enemy.deathSpriteSheet.animName, {
            loop: false,
            speed: params.enemy.deathSpriteSheet.animSpeed
          });

          const durationSec =
            params.enemy.deathSpriteSheet.frames /
            Math.max(1, params.enemy.deathSpriteSheet.animSpeed);
          k.wait(durationSec + 0.05, () => {
            if (death.exists()) k.destroy(death);
          });
        }

        if (k.get("enemy").length === 0) {
          triggerWin();
        }
      });

      k.onCollide("enemy", "player", () => {
        handlePlayerHit();
      });

      k.onCollide("enemyBullet", "player", (enemyBullet: any) => {
        k.destroy(enemyBullet);
        handlePlayerHit();
      });

      k.onCollide(
        "bullet",
        "enemyBullet",
        (playerBullet: any, enemyBullet: any) => {
          k.destroy(playerBullet);
          k.destroy(enemyBullet);
        }
      );
    };

    initGame();

    return () => {
      cancelled = true;
      // #region agent log
      fetch(
        "http://127.0.0.1:7242/ingest/c4d7a18e-82ad-4b0f-a394-e7935809d49a",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: "src/components/Game.tsx:cleanup",
            message: "useEffect cleanup",
            data: {
              canvasIsConnected: canvas.isConnected,
              containerCanvasCount:
                gameContainerRef.current?.querySelectorAll("canvas").length ??
                null,
              hasParentNode: !!canvas.parentNode
            },
            timestamp: Date.now(),
            sessionId: "debug-session",
            runId,
            hypothesisId: "H3"
          })
        }
      ).catch(() => {});
      // #endregion
      k.quit();
      if (gameContainerRef.current && canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, []);

  return <div ref={gameContainerRef}></div>;
};

export default Game;
