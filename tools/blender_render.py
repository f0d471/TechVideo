"""Headless Blender procedural 3D shot renderer bridge.

Usage via CLI:
  blender -b -P videos/<id>/blender/<shot>.py -- --out videos/<id>/renders/<shot> --fps 60 --frames 180

Provides helper utilities that Blender `bpy` scripts in `videos/<id>/blender/` can import
to configure deterministic Cycles / EEVEE Next 1080p60 rendering with transparent film support.
"""
import argparse
import os
import sys


def parse_blender_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True, help="Output directory or file prefix")
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--frames", type=int, default=180)
    parser.add_argument("--engine", choices=["CYCLES", "BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"], default="CYCLES")
    parser.add_argument("--samples", type=int, default=64)
    parser.add_argument("--transparent", action="store_true")
    return parser.parse_args(argv)


def configure_render(bpy, args, width=1920, height=1080):
    scene = bpy.context.scene
    scene.render.engine = args.engine
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = args.fps
    scene.frame_start = 1
    scene.frame_end = args.frames
    scene.render.film_transparent = args.transparent

    if args.engine == "CYCLES":
        scene.cycles.samples = args.samples
        scene.cycles.use_denoising = True
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for dev_type in ("OPTIX", "CUDA", "HIP", "METAL"):
            try:
                prefs.compute_device_type = dev_type
                prefs.get_devices()
                if any(d.type == dev_type for d in prefs.devices):
                    scene.cycles.device = "GPU"
                    for d in prefs.devices:
                        d.use = True
                    break
            except Exception:
                continue

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    scene.render.filepath = os.path.abspath(args.out)
    if args.transparent:
        scene.render.image_settings.file_format = "PNG"
        scene.render.image_settings.color_mode = "RGBA"
    else:
        scene.render.image_settings.file_format = "FFMPEG"
        scene.render.ffmpeg.format = "MPEG4"
        scene.render.ffmpeg.codec = "H264"
        scene.render.ffmpeg.constant_rate_factor = "HIGH"
    return scene
