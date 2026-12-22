"""Junta las piezas de Quaternius que usa el juego en public/modelos/kit.glb y encoge las texturas.
Uso: python arte/empaqueta.py CARPETA_ALDEA CARPETA_PROPS CARPETA_GATOS   (packs descomprimidos; necesita pillow)"""
import json, struct, sys
from pathlib import Path
from PIL import Image

aldea, props, gatos = map(Path, sys.argv[1:4]); AQUI = Path(__file__).parent.parent
PIEZAS = {
 aldea / "glTF": """Balcony_Cross_Straight Balcony_Simple_Straight Corner_Exterior_Brick Corner_Exterior_Wood Corner_ExteriorWide_Wood DoorFrame_Flat_WoodDark
  DoorFrame_Round_Brick DoorFrame_Round_WoodDark Door_1_Round Door_2_Flat Door_4_Round Floor_UnevenBrick Floor_WoodDark Overhang_Plaster_Long Prop_Brick1 Prop_Brick2 Prop_Brick3
  Prop_Chimney Prop_Chimney2 Prop_Crate Prop_Support Prop_Vine1 Prop_Vine2 Prop_Vine4 Prop_Vine5 Prop_Vine6 Prop_Vine9 Prop_Wagon Prop_WoodenFence_Extension1 Prop_WoodenFence_Single
  Roof_Front_Brick4 Roof_Front_Brick6 Roof_Front_Brick8 Roof_RoundTiles_4x4 Roof_RoundTiles_4x6 Roof_RoundTiles_4x8 Roof_RoundTiles_6x6 Roof_RoundTiles_6x8 Roof_RoundTiles_6x10 Roof_RoundTiles_8x10
  Roof_Tower_RoundTiles Roof_Wooden_2x1 Stairs_Exterior_Straight Stair_Interior_Solid Wall_Arch Wall_Plaster_Door_Flat Wall_Plaster_Door_Round Wall_Plaster_Straight Wall_Plaster_Straight_Base
  Wall_Plaster_Window_Thin_Round Wall_Plaster_Window_Wide_Flat Wall_Plaster_Window_Wide_Round Wall_Plaster_WoodGrid Wall_UnevenBrick_Door_Round Wall_UnevenBrick_Straight
  Wall_UnevenBrick_Window_Thin_Round Wall_UnevenBrick_Window_Wide_Round WindowShutters_Wide_Flat_Open WindowShutters_Wide_Round_Open WindowShutters_Thin_Round_Open Window_Thin_Round1 Window_Wide_Flat1 Window_Wide_Round1""",
 props / "Exports/glTF": """Anvil Anvil_Log Axe_Bronze Bag Banner_1 Banner_1_Cloth Banner_2 Banner_2_Cloth Barrel Barrel_Apples Barrel_Holder Bed_Twin1 Bench BookGroup_Medium_1 BookGroup_Medium_2 BookStand Book_Stack_1
  Bookcase_2 Bottle_1 Bucket_Wooden_1 Cabinet CandleStick CandleStick_Stand CandleStick_Triple Candle_1 Candle_2 Carrot Cauldron Chain_Coil Chair_1 Chalice Chandelier Chest_Wood Coin Coin_Pile Crate_Wooden Dummy
  FarmCrate_Apple FarmCrate_Carrot FarmCrate_Empty Key_Metal Lantern_Wall Mug Peg_Rack Pickaxe_Bronze Pot_1 Pouch_Large Rope_1 Rope_2 Rope_3 Scroll_1 Scroll_2 Shelf_Arch Shelf_Simple Shelf_Small_Bottles Shield_Wooden
  SmallBottle Stall_Cart_Empty Stall_Empty Stool Sword_Bronze Table_Large Table_Plate Torch_Metal Vase_2 Vase_4 WeaponStand Whetstone Workbench Workbench_Drawers""",
}
TAM = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; N = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
sal = dict(asset={"version": "2.0"}, scene=0, scenes=[{"nodes": []}], nodes=[], meshes=[], materials=[], accessors=[], bufferViews=[], buffers=[{}])
bina = bytearray(); mats = {}

def mete(g, crudo, k, indices):
    a = g["accessors"][k]; v = g["bufferViews"][a["bufferView"]]; n = TAM[a["componentType"]] * N[a["type"]]
    ini = v.get("byteOffset", 0) + a.get("byteOffset", 0); paso = v.get("byteStride", n)
    datos = b"".join(crudo[ini + i * paso: ini + i * paso + n] for i in range(a["count"])) if paso != n else crudo[ini: ini + a["count"] * n]
    while len(bina) % 4: bina.append(0)
    sal["bufferViews"].append(dict(buffer=0, byteOffset=len(bina), byteLength=len(datos), target=34963 if indices else 34962)); bina.extend(datos)
    sal["accessors"].append({**{q: a[q] for q in ("componentType", "count", "type", "min", "max", "normalized") if q in a}, "bufferView": len(sal["bufferViews"]) - 1}); return len(sal["accessors"]) - 1

for carpeta, nombres in PIEZAS.items():
    for nombre in nombres.split():
        g = json.loads((carpeta / f"{nombre}.gltf").read_text("utf8")); crudo = (carpeta / g["buffers"][0]["uri"]).read_bytes(); base = len(sal["meshes"])
        for m in g["meshes"]:
            ps = []
            for p in m["primitives"]:
                mn = g["materials"][p["material"]]["name"]
                if mn not in mats: mats[mn] = len(mats); sal["materials"].append({"name": mn})
                ps.append(dict(attributes={q: mete(g, crudo, p["attributes"][q], False) for q in ("POSITION", "NORMAL", "TEXCOORD_0") if q in p["attributes"]}, indices=mete(g, crudo, p["indices"], True), material=mats[mn]))
            sal["meshes"].append({"name": m["name"], "primitives": ps})
        def copia(i):
            n = g["nodes"][i]; r = {q: n[q] for q in ("translation", "rotation", "scale", "matrix") if q in n}
            if "mesh" in n: r["mesh"] = base + n["mesh"]
            if n.get("children"): r["children"] = [copia(j) for j in n["children"]]
            sal["nodes"].append(r); return len(sal["nodes"]) - 1
        hijos = [copia(i) for i in g["scenes"][g.get("scene", 0)]["nodes"]]
        sal["nodes"].append({"name": nombre, "children": hijos}); sal["scenes"][0]["nodes"].append(len(sal["nodes"]) - 1)
while len(bina) % 4: bina.append(0)
sal["buffers"][0]["byteLength"] = len(bina); j = json.dumps(sal, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
(AQUI / "public/modelos/kit.glb").write_bytes(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(bina)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(bina), 0x4E4942) + bytes(bina))
print("kit.glb", (28 + len(j) + len(bina)) // 1024, "KB", sorted(mats))
for c, ns in ((aldea / "Textures", "Brick Plaster RockTrim RoundTiles UnevenBrick WoodTrim"), (props / "Textures", "Trim_Cloth Trim_Furniture Trim_Metal Trim_Props")):
    for n in ns.split():
        i = Image.open(c / f"T_{n}_BaseColor.png").convert("RGB"); i.resize((1024, 1024) if i.width >= 1024 else i.size, Image.LANCZOS).save(AQUI / f"public/texturas/{n}.webp", quality=82)
Image.open(aldea / "Textures/T_VineLeaf.png").save(AQUI / "public/texturas/VineLeaf.webp", quality=80)
for n in ("cat", "owl", "fox"): (AQUI / f"public/modelos/{n}.glb").write_bytes((gatos / f"GLB/animal_{n}.glb").read_bytes())
