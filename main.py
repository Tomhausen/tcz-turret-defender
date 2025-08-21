# dif curve
# traps
# waves
# new map
# upgrade
# enemy damage effect
# freeze Turret
# shop

# on start code
Enemy = SpriteKind.enemy
Projectile = SpriteKind.projectile
Turret = SpriteKind.create()
# gm1
Shop_Item = SpriteKind.create()
shop_open = False
items = [assets.image("turret"), assets.image("turret")]
costs = [100, 100]
# /gm1
enemy_speed = 10
enemy_health = 1

def on_start():
    info.set_life(5)
    info.set_score(200)
    tiles.set_tilemap(assets.tilemap("level 1"))
    scene.center_camera_at(128, 240)
    browserEvents.create_collider_on_click(browserEvents.mouse_left, True, click_collider)
    scene.scrollTilemapWithMouse(3, 10)
on_start()
# end of on start code

def create_shop():
    for i in range(len(items)):
        item = sprites.create(items[i], Shop_Item)
        item.say_text(costs[i])
        item.set_flag(SpriteFlag.GHOST_THROUGH_SPRITES, False)
        item.set_position(randint(1, 100), randint(1, 100))

# gm1
def open_shop():
    if len(sprites.all_of_kind(Shop_Item)) > 0:
        return
    game.pauseAndRun(create_shop, True)
controller.B.on_event(ControllerButtonEvent.PRESSED, open_shop)
# /gm1

# gm1
def select_item(item, collider):
    collider.destroy()
    print(1)
    for other_sprite in sprites.all_of_kind(item.kind()):
        if other_sprite != item:
            other_sprite.destroy()
sprites.on_overlap(Shop_Item, click_collider, select_item)
# /gm1

def enemy_hit(enemy, projectile):
    projectile.destroy()
    sprites.change_data_number_by(enemy, "health", -1)
    if sprites.read_data_number(enemy, "health") < 1:
        enemy.destroy()
        info.change_score_by(50)
sprites.on_overlap(Enemy, Projectile, enemy_hit)

def enemy_hits_end(enemy, location):
    enemy.destroy()
    info.change_life_by(-1)
scene.on_overlap_tile(Enemy, assets.tile("end"), enemy_hits_end)

def place_turret(click_collider, location):
    click_collider.destroy()
    if info.score() < 100:
        return
    tiles.set_tile_at(location, assets.tile("turret floor"))
    turret = sprites.create(assets.image("turret"), Turret)
    tiles.place_on_tile(turret, location)
    info.change_score_by(-100)
scene.on_overlap_tile(click_collider, assets.tile("floor"), place_turret)

def fire_at_enemy(turret):
    for enemy in spriteutils.get_sprites_within(Enemy, 35, turret):
        angle = spriteutils.angle_from(turret, enemy)
        pip = sprites.create_projectile_from_sprite(assets.image("pip"), turret, 0, 0)
        pip.set_flag(SpriteFlag.GHOST_THROUGH_WALLS, True)
        pip.set_flag(SpriteFlag.AUTO_DESTROY, False)
        pip.lifespan = 1000
        spriteutils.set_velocity_at_angle(pip, angle, enemy_speed * 5)

def turret_behaviour():
    for turret in sprites.all_of_kind(Turret):
        fire_at_enemy(turret)
game.on_update_interval(1000, turret_behaviour)

def spawn_enemy():
    enemy = tilesAdvanced.create_pathfinder_sprite(assets.image("enemy"), Enemy)
    tiles.place_on_random_tile(enemy, assets.tile("start"))
    end = tiles.get_tiles_by_type(assets.tile("end"))[0]
    path = scene.a_star(enemy.tilemap_location(), end)
    scene.follow_path(enemy, path, enemy_speed)
    sprites.set_data_number(enemy, "health", enemy_health)
game.on_update_interval(2000, spawn_enemy)

def increase_difficulty():
    global enemy_health, enemy_speed
    enemy_health += 1
    enemy_speed *= 1.1
game.on_update_random_interval(10000, 10000, False, increase_difficulty)
