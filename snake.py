"""贪吃蛇：方向键控制，吃到食物变长，撞墙或撞到自己结束。"""

import random
import sys

import pygame

WIDTH, HEIGHT = 600, 400
CELL = 20
COLS, ROWS = WIDTH // CELL, HEIGHT // CELL
FPS = 10

BG_COLOR = (18, 18, 22)
SNAKE_COLOR = (76, 200, 106)
HEAD_COLOR = (150, 240, 170)
FOOD_COLOR = (231, 76, 60)
TEXT_COLOR = (235, 235, 235)
HINT_COLOR = (160, 160, 165)

UP, DOWN, LEFT, RIGHT = (0, -1), (0, 1), (-1, 0), (1, 0)
DIRECTIONS = {
    pygame.K_UP: UP,
    pygame.K_DOWN: DOWN,
    pygame.K_LEFT: LEFT,
    pygame.K_RIGHT: RIGHT,
}

# 系统里能显示中文的字体，按优先级尝试
FONT_CANDIDATES = ["hiraginosansgb", "pingfangsc", "heiti", "microsoftyahei", "notosanscjksc"]

_fonts = {}


def get_font(size):
    if size not in _fonts:
        _fonts[size] = pygame.font.SysFont(FONT_CANDIDATES, size)
    return _fonts[size]


class Game:
    def __init__(self):
        self.reset()

    def reset(self):
        cx, cy = COLS // 2, ROWS // 2
        self.snake = [(cx, cy), (cx - 1, cy), (cx - 2, cy)]
        self.direction = RIGHT
        self.next_direction = RIGHT
        self.turn_queued = False
        self.score = 0
        self.game_over = False
        self.food = self.spawn_food()

    def spawn_food(self):
        occupied = set(self.snake)
        free = [(x, y) for x in range(COLS) for y in range(ROWS) if (x, y) not in occupied]
        return random.choice(free)

    def turn(self, direction):
        if self.turn_queued:
            return  # 一个逻辑帧只接受一次转向，避免快速连按绕回自己身上
        if (direction[0] + self.direction[0], direction[1] + self.direction[1]) == (0, 0):
            return  # 不能 180 度掉头
        self.next_direction = direction
        self.turn_queued = True

    def update(self):
        if self.game_over:
            return

        self.direction = self.next_direction
        self.turn_queued = False

        head = (self.snake[0][0] + self.direction[0], self.snake[0][1] + self.direction[1])
        hit_wall = not (0 <= head[0] < COLS and 0 <= head[1] < ROWS)
        if hit_wall or head in self.snake[:-1]:  # 尾巴这一步会让位，不算撞
            self.game_over = True
            return

        self.snake.insert(0, head)
        if head == self.food:
            self.score += 10
            self.food = self.spawn_food()
        else:
            self.snake.pop()

    def draw(self, screen):
        screen.fill(BG_COLOR)
        self.draw_cell(screen, self.food, FOOD_COLOR)
        for cell in self.snake[1:]:
            self.draw_cell(screen, cell, SNAKE_COLOR)
        self.draw_cell(screen, self.snake[0], HEAD_COLOR)

        score_text = get_font(26).render(f"得分: {self.score}", True, TEXT_COLOR)
        screen.blit(score_text, (10, 8))

        if self.game_over:
            self.draw_game_over(screen)

    @staticmethod
    def draw_cell(screen, cell, color):
        x, y = cell
        pygame.draw.rect(screen, color, (x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2))

    def draw_game_over(self, screen):
        mask = pygame.Surface((WIDTH, HEIGHT), pygame.SRCALPHA)
        mask.fill((0, 0, 0, 180))
        screen.blit(mask, (0, 0))

        title = get_font(56).render("游戏结束", True, TEXT_COLOR)
        score = get_font(36).render(f"得分: {self.score}", True, TEXT_COLOR)
        hint = get_font(24).render("按 ESC 退出", True, HINT_COLOR)

        screen.blit(title, title.get_rect(center=(WIDTH // 2, HEIGHT // 2 - 50)))
        screen.blit(score, score.get_rect(center=(WIDTH // 2, HEIGHT // 2 + 10)))
        screen.blit(hint, hint.get_rect(center=(WIDTH // 2, HEIGHT // 2 + 60)))


def main():
    pygame.init()
    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption("贪吃蛇")
    clock = pygame.time.Clock()

    game = Game()
    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    running = False
                elif not game.game_over and event.key in DIRECTIONS:
                    game.turn(DIRECTIONS[event.key])

        game.update()
        game.draw(screen)
        pygame.display.flip()
        clock.tick(FPS)

    pygame.quit()
    sys.exit()


if __name__ == "__main__":
    main()
