"""Глитч-глаз. Установка: python -m pip install pygame-ce
Пробел — пауза. Наведи курсор на глаз, чтобы управлять взглядом.
"""
import base64
import io
import math
from pathlib import Path
import pygame

FPS = 60
SPEED = 1.0
GLOW = 1.0
ATLAS = None
WIDTH, HEIGHT = 960, 540
STOPS = [(0, -.26, -.05), (1.7, .54, -.22), (3.6, .33, .36),
         (5.4, -.59, .25), (7.2, -.15, -.41), (9.4, .58, .12),
         (11.3, .04, -.08), (13.1, -.26, -.05)]


def render(surface, atlas, t, pointer=None):
    if pointer is None:
        i = max(i for i, stop in enumerate(STOPS) if stop[0] <= t)
        start, x, y = STOPS[i]
        _, px, py = STOPS[max(0, i-1)]
        p = min(1, (t-start)/.22)
        k = p*p*(3-2*p)
        angle = math.tau*t/15
        gx = px+(x-px)*k + .025*math.sin(5*angle)
        gy = py+(y-py)*k + .025*math.sin(4*angle)
    else:
        gx, gy = pointer
    surface.blit(atlas, (0, 0), (0, 0, WIDTH, HEIGHT))
    surface.blit(atlas, (round(238+gx*202), round(22+gy*108)), (0, 2*HEIGHT, 480, 480))
    surface.blit(atlas, (0, 0), (0, HEIGHT, WIDTH, HEIGHT))
    for onset in (2.4, 5.45, 8.82, 12.31):
        dt = t-onset
        if not 0 <= dt < .22:
            continue
        tick = int(dt*40)
        for band in range(5):
            top = 36+(round(onset*100)+band*109+tick*31)%457
            height = 3+(band*11+tick*3)%16
            offset = (-1 if band%2 else 1)*(5+(band*4+tick*3)%23)
            stripe = surface.subsurface((0, top, WIDTH, height)).copy()
            surface.blit(stripe, (offset, top))
            surface.fill((0,34,33) if band%2 else (43,0,9), (0, top, WIDTH, height), pygame.BLEND_RGB_ADD)
    if GLOW < 1:
        surface.fill((round(255*GLOW),)*3, special_flags=pygame.BLEND_RGB_MULT)
    elif GLOW > 1:
        extra = surface.copy()
        extra.fill((min(255,round(255*(GLOW-1))),)*3, special_flags=pygame.BLEND_RGB_MULT)
        surface.blit(extra, (0, 0), special_flags=pygame.BLEND_RGB_ADD)


def main():
    pygame.init()
    try:
        display = pygame.display.set_mode((WIDTH, HEIGHT), pygame.RESIZABLE)
        pygame.display.set_caption('ASCII Studio — Глитч-глаз')
        source = io.BytesIO(base64.b64decode(ATLAS)) if ATLAS else Path(__file__).with_name('glitch-atlas.png')
        atlas = pygame.image.load(source).convert_alpha()
        frame = pygame.Surface((WIDTH, HEIGHT))
        clock = pygame.time.Clock()
        t, paused, tracking = 0., False, False
        while True:
            dt = clock.tick(FPS) / 1000
            for event in pygame.event.get():
                if event.type == pygame.QUIT or (event.type == pygame.KEYDOWN and event.key == pygame.K_ESCAPE):
                    return
                if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                    paused = not paused
                if event.type == pygame.MOUSEMOTION:
                    tracking = True
                if event.type == pygame.WINDOWLEAVE:
                    tracking = False
            if not paused:
                t = (t + dt*SPEED) % 15
            view = frame.get_rect().fit(display.get_rect())
            mx, my = pygame.mouse.get_pos()
            pointer = None
            if tracking and view.collidepoint(mx, my):
                pointer = ((mx-view.centerx)/(view.width/2), (my-view.centery)/(view.height/2))
            render(frame, atlas, t, pointer)
            display.fill('black')
            display.blit(pygame.transform.smoothscale(frame, view.size), view)
            pygame.display.flip()
    finally:
        pygame.quit()


if __name__ == '__main__':
    main()
