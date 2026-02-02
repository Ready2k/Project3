#!/usr/bin/env python3
"""
Convert PR3 video files to optimized GIFs using MCP demo recorder tools.
Based on settings from examples/recording_prompt.txt
"""

import os
import sys
from pathlib import Path

# Video source directory (adjust path as needed)
PR3_VIDEO_DIR = "/Users/jamescregeen/Portfolio/portfolio-examples/docs/assets/pr3"
OUTPUT_DIR = "./exports/pr3_gifs"

# Settings from recording_prompt.txt
SETTINGS = {
    # Original recording settings
    "NATIVE_WIDTH": 3023,
    "NATIVE_HEIGHT": 1963,
    "RECORD_FPS": 30,
    
    # Web MP4 settings
    "WEB_MP4_WIDTH": 3023,
    "WEB_MP4_HEIGHT": 1963,
    
    # GIF settings (optimized for web)
    "GIF_WIDTH": 640,
    "GIF_FPS": 10,
    "GIF_COLORS": 128,
    
    # Quality settings
    "CRF": 23,  # Good quality compression
    "DITHER": "sierra2_4a"  # Good dithering for GIFs
}

def get_video_files():
    """Get list of video files to convert."""
    video_extensions = ['.mp4', '.mov', '.avi', '.mkv']
    video_files = []
    
    if not os.path.exists(PR3_VIDEO_DIR):
        print(f"Error: Directory {PR3_VIDEO_DIR} not found")
        return []
    
    for file in os.listdir(PR3_VIDEO_DIR):
        if any(file.lower().endswith(ext) for ext in video_extensions):
            video_files.append(os.path.join(PR3_VIDEO_DIR, file))
    
    return video_files

def create_slug_from_filename(filename):
    """Create a web-friendly slug from filename."""
    name = Path(filename).stem
    # Convert to kebab-case as specified in prompt
    slug = name.lower().replace('_', '-').replace(' ', '-')
    # Remove any non-alphanumeric characters except hyphens
    slug = ''.join(c for c in slug if c.isalnum() or c == '-')
    return f"pr3-{slug}"

def main():
    """Main conversion function."""
    print("PR3 Video to GIF Converter")
    print("=" * 40)
    
    # Create output directory
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    # Get video files
    video_files = get_video_files()
    
    if not video_files:
        print("No video files found in the specified directory.")
        print(f"Please check: {PR3_VIDEO_DIR}")
        return
    
    print(f"Found {len(video_files)} video files:")
    for video in video_files:
        print(f"  - {os.path.basename(video)}")
    
    print("\nConversion Settings:")
    print(f"  - Original Resolution: {SETTINGS['NATIVE_WIDTH']}x{SETTINGS['NATIVE_HEIGHT']}")
    print(f"  - GIF Resolution: {SETTINGS['GIF_WIDTH']}px wide")
    print(f"  - GIF FPS: {SETTINGS['GIF_FPS']}")
    print(f"  - GIF Colors: {SETTINGS['GIF_COLORS']}")
    print(f"  - Output Directory: {OUTPUT_DIR}")
    
    print("\nTo convert these files, use the MCP tools with these commands:")
    print("=" * 60)
    
    for video_file in video_files:
        slug = create_slug_from_filename(video_file)
        output_path = os.path.join(OUTPUT_DIR, f"{slug}.gif")
        
        print(f"\n# Converting: {os.path.basename(video_file)}")
        print(f"# Slug: {slug}")
        
        # Method 1: Using the pipeline tool (recommended)
        print("## Option 1: Complete Pipeline")
        print("mcp_demo_recorder_convert_and_publish(")
        print(f'    inputPath="{video_file}",')
        print(f'    slug="{slug}",')
        print("    wantGif=True,")
        print(f"    width={SETTINGS['GIF_WIDTH']},")
        print(f"    fps={SETTINGS['GIF_FPS']},")
        print(f"    gifColors={SETTINGS['GIF_COLORS']},")
        print('    repoRoot="/Users/jamescregeen/Portfolio/portfolio-examples"')
        print(")")
        
        # Method 2: Step by step
        print("\n## Option 2: Step-by-Step")
        print("# Step 1: Convert to optimized MP4")
        print("mcp_demo_recorder_convert_video(")
        print(f'    inputPath="{video_file}",')
        print(f'    outBaseName="{slug}",')
        print(f"    width={SETTINGS['WEB_MP4_WIDTH']},")
        print(f"    fps={SETTINGS['RECORD_FPS']},")
        print(f"    crf={SETTINGS['CRF']}")
        print(")")
        
        print("\n# Step 2: Create GIF")
        print("mcp_demo_recorder_gifify(")
        print(f'    inputPath="{slug}.mp4",')
        print(f'    outBaseName="{slug}",')
        print(f"    width={SETTINGS['GIF_WIDTH']},")
        print(f"    fps={SETTINGS['GIF_FPS']},")
        print(f'    dither="{SETTINGS["DITHER"]}"')
        print(")")
        
        print("\n# Step 3: Optimize GIF")
        print("mcp_demo_recorder_optimize_gif(")
        print(f'    inputGif="{slug}.gif",')
        print(f"    colors={SETTINGS['GIF_COLORS']},")
        print("    interlace=False")
        print(")")
        
        print("-" * 40)

if __name__ == "__main__":
    main()