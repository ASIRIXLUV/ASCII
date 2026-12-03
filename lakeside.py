"""Качели у озера. Запуск: python -m pip install pygame-ce av numpy"""
import base64
import io
from pathlib import Path
import time

import av
import pygame

FPS = 30
SPEED = 1.0
GLOW = 1.0
MOVIE = None


def main():
    source = io.BytesIO(base64.b64decode(MOVIE)) if MOVIE else str(Path(__file__).with_name("lakeside.mp4"))
    pygame.init()
    try:
        with av.open(source) as film:
            stream = film.streams.video[0]
            stream.thread_type = "AUTO"
            duration = float(stream.duration * stream.time_base)
            rate = float(stream.average_rate)
            width, height = stream.codec_context.width, stream.codec_context.height
            desktop = pygame.display.get_desktop_sizes()[0]
            scale = min(1.0, desktop[0] * 0.9 / width, desktop[1] * 0.86 / height)
            screen = pygame.display.set_mode((int(width * scale), int(height * scale)), pygame.RESIZABLE)
            pygame.display.set_caption("ASCII Studio — Качели у озера")
            clock = pygame.time.Clock()
            frames = film.decode(stream)
            current = None
            previous = -1
            paused = False
            t = 0.0
            last = time.monotonic()
            while True:
                now = time.monotonic()
                if not paused:
                    t = (t + (now - last) * SPEED) % duration
                last = now
                for event in pygame.event.get():
                    if event.type == pygame.QUIT or (event.type == pygame.KEYDOWN and event.key == pygame.K_ESCAPE):
                        return
                    if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                        paused = not paused
                target = min(round(duration * rate)-1, int(t * rate))
                if target < previous:
                    film.seek(0, stream=stream)
                    frames = film.decode(stream)
                    previous = -1
                if target != previous:
                    for _ in range(previous + 1, target + 1):
                        frame = next(frames)
                    current = pygame.image.frombytes(frame.to_ndarray(format="rgb24").tobytes(), (width, height), "RGB")
                    if GLOW != 1.0:
                        if GLOW < 1:
                            current.fill((round(255 * GLOW),)*3, special_flags=pygame.BLEND_RGB_MULT)
                        else:
                            extra = current.copy()
                            extra.fill((round(255*(GLOW-1)),)*3, special_flags=pygame.BLEND_RGB_MULT)
                            current.blit(extra,(0,0),special_flags=pygame.BLEND_RGB_ADD)
                    previous = target
                w, h = screen.get_size()
                fit = min(w / width, h / height)
                view = pygame.transform.scale(current,(max(1,round(width*fit)),max(1,round(height*fit))))
                screen.fill("black")
                screen.blit(view,view.get_rect(center=(w//2,h//2)))
                pygame.display.flip()
                clock.tick(max(1, FPS))
    finally:
        pygame.quit()


if __name__ == "__main__":
    main()
