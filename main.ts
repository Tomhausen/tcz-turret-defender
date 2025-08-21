//  dif curve
//  traps
//  waves
//  new map
//  upgrade
//  enemy damage effect
//  freeze Turret
//  shop
//  on start code
let Enemy = SpriteKind.Enemy
let Projectile = SpriteKind.Projectile
let Turret = SpriteKind.create()
//  gm1
let Shop_Item = SpriteKind.create()
let shop_open = false
let items = [assets.image`turret`, assets.image`turret`]
let costs = [100, 100]
//  /gm1
let enemy_speed = 10
let enemy_health = 1
function on_start() {
    info.setLife(5)
    info.setScore(200)
    tiles.setTilemap(assets.tilemap`level 1`)
    scene.centerCameraAt(128, 240)
    browserEvents.createColliderOnClick(browserEvents.MouseLeft, true, ClickCollider)
    scene.scrollTilemapWithMouse(3, 10)
}

on_start()
//  end of on start code
function create_shop() {
    let item: Sprite;
    for (let i = 0; i < items.length; i++) {
        item = sprites.create(items[i], Shop_Item)
        item.sayText(costs[i])
        item.setFlag(SpriteFlag.GhostThroughSprites, false)
        item.setPosition(randint(1, 100), randint(1, 100))
    }
}

//  gm1
//  game.pauseAndRun(create_shop)
controller.B.onEvent(ControllerButtonEvent.Pressed, function open_shop() {
    if (sprites.allOfKind(Shop_Item).length > 0) {
        return
    }
    
})
//  /gm1
//  gm1
sprites.onOverlap(Shop_Item, ClickCollider, function select_item(item: Sprite, collider: Sprite) {
    collider.destroy()
    console.log(1)
    for (let other_sprite of sprites.allOfKind(item.kind())) {
        if (other_sprite != item) {
            other_sprite.destroy()
        }
        
    }
})
//  /gm1
sprites.onOverlap(Enemy, Projectile, function enemy_hit(enemy: Sprite, projectile: Sprite) {
    projectile.destroy()
    sprites.changeDataNumberBy(enemy, "health", -1)
    if (sprites.readDataNumber(enemy, "health") < 1) {
        enemy.destroy()
        info.changeScoreBy(50)
    }
    
})
scene.onOverlapTile(Enemy, assets.tile`end`, function enemy_hits_end(enemy: Sprite, location: tiles.Location) {
    enemy.destroy()
    info.changeLifeBy(-1)
})
scene.onOverlapTile(ClickCollider, assets.tile`floor`, function place_turret(click_collider: Sprite, location: tiles.Location) {
    click_collider.destroy()
    if (info.score() < 100) {
        return
    }
    
    tiles.setTileAt(location, assets.tile`turret floor`)
    let turret = sprites.create(assets.image`turret`, Turret)
    tiles.placeOnTile(turret, location)
    info.changeScoreBy(-100)
})
function fire_at_enemy(turret: any) {
    let angle: number;
    let pip: Sprite;
    for (let enemy of spriteutils.getSpritesWithin(Enemy, 35, turret)) {
        angle = spriteutils.angleFrom(turret, enemy)
        pip = sprites.createProjectileFromSprite(assets.image`pip`, turret, 0, 0)
        pip.setFlag(SpriteFlag.GhostThroughWalls, true)
        pip.setFlag(SpriteFlag.AutoDestroy, false)
        pip.lifespan = 1000
        spriteutils.setVelocityAtAngle(pip, angle, enemy_speed * 5)
    }
}

game.onUpdateInterval(1000, function turret_behaviour() {
    for (let turret of sprites.allOfKind(Turret)) {
        fire_at_enemy(turret)
    }
})
game.onUpdateInterval(2000, function spawn_enemy() {
    let enemy = tilesAdvanced.createPathfinderSprite(assets.image`enemy`, Enemy)
    tiles.placeOnRandomTile(enemy, assets.tile`start`)
    let end = tiles.getTilesByType(assets.tile`end`)[0]
    let path = scene.aStar(enemy.tilemapLocation(), end)
    scene.followPath(enemy, path, enemy_speed)
    sprites.setDataNumber(enemy, "health", enemy_health)
})
game.onUpdateRandomInterval(10000, 10000, false, function increase_difficulty() {
    
    enemy_health += 1
    enemy_speed *= 1.1
})
