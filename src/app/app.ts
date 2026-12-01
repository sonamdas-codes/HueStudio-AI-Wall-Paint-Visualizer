
import { Component, ChangeDetectorRef, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as tf from '@tensorflow/tfjs';
import * as deeplab from '@tensorflow-models/deeplab';
import { pipeline, env } from '@huggingface/transformers';
import { Auth } from './auth/auth';
import { AuthService } from './auth.service';
import { User, updateProfile } from 'firebase/auth';
import { ProjectService } from './project.service';

interface Shade {
  name: string;
  hex: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, Auth],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly projectService = inject(ProjectService);
  private authService = inject(AuthService);

currentUser: User | null = null;
authChecking = true;
isGuest = false;
profileOpen = false;
@HostListener('document:click', ['$event'])
onDocumentClick(event: MouseEvent): void {
  const target = event.target;

  if (
    this.profileOpen &&
    target instanceof Element &&
    !target.closest('.profile-wrapper')
  ) {
    this.profileOpen = false;
    this.uploadCdr.detectChanges();
  }
}
customProfilePhoto: string | null = null;
constructor() {
  this.authService.watchAuthState((user) => {
    this.currentUser = user;
    this.customProfilePhoto = user
  ? localStorage.getItem('profilePhoto_' + user.uid)
  : null;
    this.authChecking = false;

    if (user) {
  this.isGuest = false;
}

this.loadProjects();

this.uploadCdr.detectChanges();
  });
}
uploadProfilePhoto(event: Event): void {

  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file || !this.currentUser) return;

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image.');
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert('Please select an image smaller than 2 MB.');
    return;
  }

  const userId = this.currentUser.uid;
  const reader = new FileReader();

  reader.onload = () => {
    const photo = reader.result as string;

    try {
      localStorage.setItem('profilePhoto_' + userId, photo);

      if (this.currentUser?.uid === userId) {
       this.customProfilePhoto = photo;
this.profileOpen = false;

this.uploadCdr.markForCheck();
this.uploadCdr.detectChanges();
      }
    } catch {
      alert('Unable to save profile photo.');
    }
  };

  reader.readAsDataURL(file);
}
removeProfilePhoto(): void {
  if (!this.currentUser) return;

  const confirmed = confirm(
    'Do you want to remove your profile photo?'
  );

  if (!confirmed) return;

  localStorage.removeItem(
    'profilePhoto_' + this.currentUser.uid
  );

  this.customProfilePhoto = null;
  this.uploadCdr.detectChanges();
}
async editProfileName(): Promise<void> {
  if (!this.currentUser) return;

  const newName = prompt(
    'Enter your new display name:',
    this.currentUser.displayName || ''
  );

  if (newName === null) return;

  const name = newName.trim();

  if (!name) {
    alert('Please enter a valid name.');
    return;
  }

  if (name.length > 50) {
    alert('Name must be under 51 characters.');
    return;
  }

  try {
    await updateProfile(this.currentUser, {
      displayName: name
    });

    this.uploadCdr.detectChanges();

    alert('Profile name updated successfully!');
  } catch (error) {
    console.error('Profile update failed:', error);
    alert('Unable to update profile name.');
  }
}
continueAsGuest(): void {
  this.isGuest = true;
  this.authChecking = false;

  this.loadProjects();

  this.uploadCdr.detectChanges();
}

async logout(): Promise<void> {
  try {
    await this.authService.logout();

    this.currentUser = null;
    this.isGuest = false;
    this.profileOpen = false;
    this.customProfilePhoto = null;

    this.savedProjects = [];
    this.resetEditingProject();

    this.clearAllWalls();
    this.resetAI();

    this.uploadedImage = null;
    this.paintingMode = 'none';
    this.activePage = 'visualizer';

    this.uploadCdr.detectChanges();

  } catch (error) {
    console.error('Logout failed:', error);
  }
}
  private advancedWallModel:
  Awaited<ReturnType<typeof pipeline<'image-segmentation'>>>
  | null = null;
  private wallModel: deeplab.SemanticSegmentation | null = null;

isDetectingWalls = false;
editingProjectId: number | null = null;
editingCloudId: string | null = null;
editingProjectName = '';

autoWallDetected = false;

autoWallMask: string | null = null;

wallDetectionStatus = '';
  eraserMode = false;

eraserSize = 25;

isErasing = false;

erasedPoints: {
  x: number;
  y: number;
  size: number;
}[] = [];
brushMode = false;

brushSize = 25;

isPainting = false;

brushPoints:
 {
  x: number;
  y: number;
  size: number;
}[] = [];paintHistory: {
  brush: { x: number; y: number; size: number }[];
  erased: { x: number; y: number; size: number }[];
  color: string;
  colorName: string;
  opacity: number;
  finish: string;
  applied: boolean;
}[] = [];

paintRedoHistory: {
  brush: { x: number; y: number; size: number }[];
  erased: { x: number; y: number; size: number }[];
  color: string;
  colorName: string;
  opacity: number;
  finish: string;
  applied: boolean;
}[] = [];
  private readonly uploadCdr = inject(ChangeDetectorRef);
  activePage: string = 'visualizer';
  openProfilePage(): void {
  this.activePage = 'profile';
  this.profileOpen = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

savedProjects: any[] = [];

projectName: string = '';
  private cdr = inject(ChangeDetectorRef);

  selectedColor = '#D9C8B5';
  selectedName = 'Soft Sand';
  opacity = 85;
  selectedFinish = 'Matte';
  aiLoading = false;
  private aiRequestId = 0;

aiAnalyzed = false;

aiError = '';

aiRecommendations: {
  name: string;
  hex: string;
}[] = [];

finishes = ['Matte', 'Satin', 'Glossy'];

selectFinish(finish: string): void {
  if (this.selectedFinish === finish) return;

  this.savePaintHistory();
  this.selectedFinish = finish;
}
saveOpacityKeyboardHistory(event: KeyboardEvent): void {
  const keys = [
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Home',
    'End',
    'PageUp',
    'PageDown'
  ];

  if (keys.includes(event.key) && !event.repeat) {
    this.savePaintHistory();
  }
}
  activeCollection = 'All Shades';
  applied = false;
  uploadedImage: string | null = 'default-room.jpg';
  selectionMode = false;
  paintingMode: 'none' | 'manual' | 'ai' = 'none';
 selectCustomColor(event: Event): void {
  const input = event.target as HTMLInputElement;

  if (this.selectedColor === input.value) return;

  this.savePaintHistory();

  this.selectedColor = input.value;
  this.selectedName = 'Custom Colour';
  this.showOriginal = false;
  this.applied = false;
}

wallPoints: { x: number; y: number }[] = [];
redoPoints: { x: number; y: number }[] = [];
paintedWalls: {
  points: { x: number; y: number }[];
  color: string;
  opacity: number;
  finish: string;
}[] = [];
saveWall(): void {
  if (!this.wallSelected || this.wallPoints.length < 3) {
    alert('Please select a wall first.');
    return;
  }

 this.paintedWalls.push({
  points: this.wallPoints.map(point => ({ ...point })),
  color: this.selectedColor,
  opacity: this.opacity,
  finish: this.selectedFinish
});

  this.wallPoints = [];
  this.redoPoints = [];
  this.wallSelected = false;
  this.selectionMode = false;
  this.showOriginal = false;
}

getSavedPolygonPoints(
  points: { x: number; y: number }[]
): string {
  return points
    .map(point => `${point.x},${point.y}`)
    .join(' ');
}

getPaintState() {
  return {
    brush: this.brushPoints.map(point => ({ ...point })),
    erased: this.erasedPoints.map(point => ({ ...point })),
    color: this.selectedColor,
    colorName: this.selectedName,
    opacity: this.opacity,
    finish: this.selectedFinish,
    applied: this.applied
  };
}

restorePaintState(state: ReturnType<App['getPaintState']>): void {
  this.brushPoints = state.brush.map(point => ({ ...point }));
  this.erasedPoints = state.erased.map(point => ({ ...point }));
  this.selectedColor = state.color;
  this.selectedName = state.colorName;
  this.opacity = state.opacity;
  this.selectedFinish = state.finish;
  this.applied = state.applied;
  this.showOriginal = false;
}

savePaintHistory(): void {
  this.paintHistory.push(this.getPaintState());
  this.paintRedoHistory = [];
}

undoPoint(): void {
  if (this.selectionMode) {
    const point = this.wallPoints.pop();

    if (point) {
      this.redoPoints.push(point);
    }

    return;
  }

  const previous = this.paintHistory.pop();

  if (!previous) return;

  this.paintRedoHistory.push(this.getPaintState());
  this.restorePaintState(previous);
}

redoPoint(): void {
  if (this.selectionMode) {
    const point = this.redoPoints.pop();

    if (point) {
      this.wallPoints.push(point);
    }

    return;
  }

  const next = this.paintRedoHistory.pop();

  if (!next) return;

  this.paintHistory.push(this.getPaintState());
  this.restorePaintState(next);
}

wallSelected = false;
showOriginal = false;

showBefore(): void {
  this.showOriginal = true;
}

showAfter(): void {
  this.showOriginal = false;
}
downloadDesign(): void {
 if (!this.uploadedImage ||
    (!this.wallSelected &&
     this.paintedWalls.length === 0 &&
     !this.autoWallDetected)) {
    alert('Please upload a room and select a wall first.');
    return;
  }

 const image = new Image();

image.onload = async () => {
    const canvas = document.createElement('canvas');

    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    ctx.drawImage(image, 0, 0);
    if (this.autoWallDetected && this.autoWallMask) {
  const maskImage = new Image();
  maskImage.src = this.autoWallMask;
  await maskImage.decode();

  const paintCanvas = document.createElement('canvas');
  paintCanvas.width = canvas.width;
  paintCanvas.height = canvas.height;

  const paintCtx = paintCanvas.getContext('2d');

  if (paintCtx) {
    paintCtx.drawImage(
      maskImage, 0, 0,
      canvas.width, canvas.height
    );

    paintCtx.globalCompositeOperation = 'source-in';
    paintCtx.fillStyle = this.selectedColor;
    paintCtx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = this.opacity / 100;

    ctx.filter =
      this.selectedFinish === 'Glossy'
        ? 'brightness(1.18) saturate(1.12)'
        : this.selectedFinish === 'Satin'
        ? 'brightness(1.08) saturate(1.05)'
        : 'none';

    ctx.drawImage(paintCanvas, 0, 0);
    ctx.restore();
  }
}

    const preview = document.querySelector('.image-editor');

    if (!preview) return;

    const scale = Math.min(
      preview.clientWidth / image.naturalWidth,
      preview.clientHeight / image.naturalHeight
    );

    const offsetX =
      (preview.clientWidth - image.naturalWidth * scale) / 2;

    const offsetY =
      (preview.clientHeight - image.naturalHeight * scale) / 2;

    const drawWall = (
  points: { x: number; y: number }[],
  color: string,
  opacity: number,
finish: string
) => {
  if (points.length < 3) return;

  ctx.beginPath();

  points.forEach((point, index) => {
    const x =
      (point.x * preview.clientWidth / 100 - offsetX) / scale;

    const y =
      (point.y * preview.clientHeight / 100 - offsetY) / scale;

    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });

  ctx.closePath();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = opacity / 100;
  ctx.fillStyle = color;

ctx.filter =
  finish === 'Glossy'
    ? 'brightness(1.18) saturate(1.12)'
    : finish === 'Satin'
    ? 'brightness(1.08) saturate(1.05)'
    : 'none';

ctx.fill();
ctx.filter = 'none';
};

this.paintedWalls.forEach(wall => {
 drawWall(
  wall.points,
  wall.color,
  wall.opacity,
  wall.finish
);
});

if (this.wallSelected) {
  drawWall(
    this.wallPoints,
    this.selectedColor,
    this.opacity,
    this.selectedFinish
  );
}

ctx.globalAlpha = 1;
ctx.globalCompositeOperation = 'source-over';
    const link = document.createElement('a');

    link.download = 'HueStudio-Room-Design.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  image.src = this.uploadedImage;
}

startSelection(): void {
  this.paintingMode = 'manual';
  if (this.isDetectingWalls) return;

  if (this.autoWallDetected) {
    const confirmed = confirm(
      'Switch to Manual Selection? Your current AI painting and corrections will be cleared.'
    );

    if (!confirmed) return;

    this.clearAllWalls();
  }
  this.paintingMode = 'manual';

  this.brushMode = false;
  this.eraserMode = false;
  this.isPainting = false;
  this.isErasing = false;

  this.selectionMode = true;
  this.wallPoints = [];
  this.redoPoints = [];
  this.wallSelected = false;
  this.showOriginal = false;
}
addWallPoint(event: MouseEvent): void {
  if (!this.selectionMode) return;
  this.redoPoints = [];

  const element = event.currentTarget as HTMLElement;
  const rect = element.getBoundingClientRect();

  this.wallPoints.push({
    x: ((event.clientX - rect.left) / rect.width) * 100,
    y: ((event.clientY - rect.top) / rect.height) * 100
  });
}

finishSelection(): void {
  if (this.wallPoints.length < 3) {
    alert('Please select at least 3 points.');
    return;
  }

  this.selectionMode = false;
  this.wallSelected = true;
}

clearSelection(): void {
  this.wallPoints = [];
  this.wallSelected = false;
  this.selectionMode = false;
}clearAllWalls(): void {
  this.paintedWalls = [];
  this.wallPoints = [];
  this.redoPoints = [];
  this.wallSelected = false;
  this.selectionMode = false;
  this.showOriginal = false;
  this.autoWallDetected = false;
this.autoWallMask = null;

this.brushPoints = [];
this.erasedPoints = [];

this.paintHistory = [];
this.paintRedoHistory = [];

this.brushMode = false;
this.eraserMode = false;
this.isPainting = false;
this.isErasing = false;
this.wallDetectionStatus = '';
}
backToModeSelection(): void {
  if (this.isDetectingWalls) return;

  if (
    this.wallSelected ||
    this.autoWallDetected ||
    this.paintedWalls.length > 0 ||
    this.wallPoints.length > 0 ||
    this.brushPoints.length > 0 ||
    this.erasedPoints.length > 0
  ) {
    const confirmed = confirm(
      'Return to mode selection? Unsaved changes will be lost.'
    );

    if (!confirmed) return;
  }

  this.clearAllWalls();
  this.paintingMode = 'none';
}
useSampleRoom(): void {
  this.clearAllWalls();
  this.resetAI();
  this.resetEditingProject();
  this.uploadedImage = 'default-room.jpg';
}
private getProjectStorageKey(): string {
  if (this.currentUser) {
    return 'huestudio-projects-' + this.currentUser.uid;
  }

  return 'huestudio-projects-guest';
}
async loadProjects(): Promise<void> {
  const storageKey = this.getProjectStorageKey();
  const userId = this.currentUser?.uid;

  this.savedProjects = [];

  try {
    // Load projects from MongoDB for logged-in users
    if (this.currentUser && !this.isGuest) {

      const response = await this.projectService.getProjects();

      if (
        storageKey !== this.getProjectStorageKey() ||
        userId !== this.currentUser?.uid
      ) return;

      this.savedProjects = response.projects.map((item: any) => ({
        ...item.projectData,
        cloudId: item._id,
        name: item.name
      }));

      console.log('Projects loaded from MongoDB successfully!');

    } else {
      // Load local projects for guest users
      const stored = localStorage.getItem(storageKey);

      this.savedProjects = stored
        ? JSON.parse(stored)
        : [];
    }

  } catch (error) {
    if (
      storageKey !== this.getProjectStorageKey() ||
      userId !== this.currentUser?.uid
    ) return;

    console.error('Failed to load projects:', error);
    this.savedProjects = [];

  } finally {
    this.uploadCdr.detectChanges();
  }
}
resetEditingProject(): void {
  this.editingProjectId = null;
  this.editingCloudId = null;
  this.editingProjectName = '';
}


openProject(project: any): void {
  this.resetAI();
  this.editingProjectId = project.id;
this.editingCloudId = project.cloudId || null;
this.editingProjectName = project.name;

  this.uploadedImage = project.image;

  this.paintedWalls = JSON.parse(
    JSON.stringify(project.walls || [])
  );

  this.wallPoints = JSON.parse(
    JSON.stringify(project.wallPoints || [])
  );

  this.wallSelected = project.wallSelected || false;
  this.autoWallDetected = project.autoWallDetected || false;
this.autoWallMask = project.autoWallMask || null;
this.paintingMode = this.autoWallDetected
  ? 'ai'
  : (this.wallSelected || this.paintedWalls.length > 0 ||
     this.wallPoints.length > 0)
    ? 'manual'
    : 'none';

this.brushPoints = JSON.parse(
  JSON.stringify(project.brushPoints || [])
);

this.erasedPoints = JSON.parse(
  JSON.stringify(project.erasedPoints || [])
);

this.paintHistory = [];
this.paintRedoHistory = [];

this.brushMode = false;
this.eraserMode = false;
this.isPainting = false;
this.isErasing = false;
this.wallDetectionStatus = '';

  this.selectedColor = project.color;
  this.selectedName = project.colorName;
  this.opacity = project.opacity;
  this.selectedFinish = project.finish;

  this.selectionMode = false;
  this.redoPoints = [];
  this.showOriginal = false;

  this.activePage = 'visualizer';
}

async deleteProject(id: number): Promise<void> {
  const confirmed = confirm(
    'Are you sure you want to delete this project?'
  );

  if (!confirmed) return;

  const project = this.savedProjects.find(
    item => item.id === id
  );

  if (!project) return;

  const storageKey = this.getProjectStorageKey();
  const userId = this.currentUser?.uid;

  try {
    // Delete from MongoDB for logged-in users
    if (this.currentUser && !this.isGuest) {
      const cloudId = (project as { cloudId?: string }).cloudId;

      if (!cloudId) {
        alert('Please refresh the page and try again.');
        return;
      }

      await this.projectService.deleteProject(cloudId);

      if (
        storageKey !== this.getProjectStorageKey() ||
        userId !== this.currentUser?.uid
      ) return;

      console.log('Project deleted from MongoDB!');
    }

    const projects = this.savedProjects.filter(
      item => item.id !== id
    );

    this.savedProjects = projects;

    // Update local storage
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(projects)
      );
    } catch (error) {
      console.warn('Local storage update failed:', error);
    }

    this.uploadCdr.detectChanges();

  } catch (error) {
    console.error('Delete project failed:', error);
    alert('Unable to delete the project. Please try again.');
  }
}
async detectWallsAdvanced(): Promise<void> {

  if (!this.uploadedImage || this.isDetectingWalls) return;
  this.paintingMode = 'ai';

  const sourceImage = this.uploadedImage;

  this.isDetectingWalls = true;
  this.wallDetectionStatus = 'Loading Advanced AI...';
  this.uploadCdr.detectChanges();

  try {

    env.allowLocalModels = false;

    if (!this.advancedWallModel) {

      this.advancedWallModel = await pipeline(
        'image-segmentation',
        'Xenova/segformer-b2-finetuned-ade-512-512',
        {
          device: 'wasm',
          dtype: 'q8'
        }
      );

    }

    this.wallDetectionStatus = 'Analyzing room surfaces...';
    this.uploadCdr.detectChanges();
    await new Promise<void>(resolve => setTimeout(resolve, 50));

    const results = await this.advancedWallModel(
      new URL(sourceImage, document.baseURI).href
    );

    if (this.uploadedImage !== sourceImage) return;

    const wall = results.find(
     item => item.label?.toLowerCase() === 'wall'
    );

    if (!wall) {
      this.wallDetectionStatus = 'No wall detected.';
      return;
    }

    const canvas = document.createElement('canvas');

    canvas.width = wall.mask.width;
    canvas.height = wall.mask.height;

    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('Canvas unavailable');

    const mask = ctx.createImageData(
      canvas.width,
      canvas.height
    );

    for (let i = 0; i < canvas.width * canvas.height; i++) {

      const index = i * 4;

      mask.data[index] = 255;
      mask.data[index + 1] = 255;
      mask.data[index + 2] = 255;

      mask.data[index + 3] =
        wall.mask.data[i * wall.mask.channels] > 127
          ? 255
          : 0;

    }
    // Smart wall mask refinement
const w = canvas.width;
const h = canvas.height;
const originalMask = new Uint8ClampedArray(mask.data);

for (let y = 2; y < h - 2; y++) {
  for (let x = 2; x < w - 2; x++) {

    const index = (y * w + x) * 4;

    if (originalMask[index + 3] === 0) {
      let wallNeighbours = 0;

      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {

          const neighbour =
            ((y + dy) * w + (x + dx)) * 4;

          if (originalMask[neighbour + 3] > 127) {
            wallNeighbours++;
          }
        }
      }

      if (wallNeighbours >= 18) {
        mask.data[index + 3] = 255;
      }
    }
  }
}

    ctx.putImageData(mask, 0, 0);

    this.autoWallMask = canvas.toDataURL('image/png');
    this.autoWallDetected = true;

    this.showOriginal = false;
    this.selectionMode = false;
    this.eraserMode = false;

    this.wallPoints = [];
    this.wallSelected = false;
    this.erasedPoints = [];
    this.brushPoints = [];
this.paintHistory = [];
this.paintRedoHistory = [];
this.brushMode = false;
this.isPainting = false;

    this.wallDetectionStatus =
      'Advanced AI wall detection completed!';

  } catch (error) {

    console.error('Advanced AI error:', error);

    this.wallDetectionStatus =
      'Advanced AI failed. Please try again.';

  } finally {

    this.isDetectingWalls = false;
    this.uploadCdr.detectChanges();

  }
}
async detectWalls(): Promise<void> {
  if (!this.uploadedImage || this.isDetectingWalls) return;

  this.isDetectingWalls = true;
  this.wallDetectionStatus = 'Loading AI model...';
  this.uploadCdr.detectChanges();

  const sourceImage = this.uploadedImage;

  try {
    await tf.ready();

    if (!this.wallModel) {
      this.wallModel = await deeplab.load({
        base: 'ade20k',
        quantizationBytes: 2
      });
    }

    this.wallDetectionStatus = 'Detecting walls and objects...';
    this.uploadCdr.detectChanges();

    const img = new Image();
    img.src = sourceImage;
    await img.decode();

    const result = await this.wallModel.segment(img);

    if (this.uploadedImage !== sourceImage) return;

    console.log('Detected objects:', result.legend);

    const wallColor = result.legend['wall'];

    if (!wallColor) {
      this.wallDetectionStatus = 'No wall detected. Try manual selection.';
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = result.width;
    canvas.height = result.height;

    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('Canvas unavailable');

    const mask = ctx.createImageData(
      canvas.width,
      canvas.height
    );

    for (let i = 0; i < mask.data.length; i += 4) {
      const isWall =
        result.segmentationMap[i] === wallColor[0] &&
        result.segmentationMap[i + 1] === wallColor[1] &&
        result.segmentationMap[i + 2] === wallColor[2];

      mask.data[i] = 255;
      mask.data[i + 1] = 255;
      mask.data[i + 2] = 255;
      mask.data[i + 3] = isWall ? 255 : 0;
    }

    // AI mask refinement
const width = canvas.width;
const height = canvas.height;

const originalMask = new Uint8ClampedArray(mask.data);

for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {

    let wallPixels = 0;

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {

        const index =
          ((y + dy) * width + (x + dx)) * 4;

        if (originalMask[index + 3] > 127) {
          wallPixels++;
        }
      }
    }

    const index = (y * width + x) * 4;

    if (wallPixels >= 7) {
      mask.data[index + 3] = 255;
    } else if (wallPixels <= 2) {
      mask.data[index + 3] = 0;
    }
  }
}

// Remove isolated unwanted paint regions
const visited = new Uint8Array(width * height);

const minRegionSize = Math.max(
  20,
  Math.floor(width * height * 0.002)
);

for (let p = 0; p < width * height; p++) {

  if (visited[p] || mask.data[p * 4 + 3] < 128) {
    continue;
  }

  const region: number[] = [p];
  visited[p] = 1;

  for (let j = 0; j < region.length; j++) {

    const current = region[j];
    const x = current % width;
    const y = Math.floor(current / width);

    const neighbours: number[] = [];

    if (x > 0) neighbours.push(current - 1);
    if (x < width - 1) neighbours.push(current + 1);
    if (y > 0) neighbours.push(current - width);
    if (y < height - 1) neighbours.push(current + width);

    for (const next of neighbours) {

      if (!visited[next] &&
          mask.data[next * 4 + 3] >= 128) {

        visited[next] = 1;
        region.push(next);

      }
    }
  }

  if (region.length < minRegionSize) {

    for (const pixel of region) {
      mask.data[pixel * 4 + 3] = 0;
    }

  }
}

ctx.putImageData(mask, 0, 0);

    this.autoWallMask = canvas.toDataURL('image/png');
    this.autoWallDetected = true;
    this.showOriginal = false;
    this.selectionMode = false;
    this.eraserMode = false;

    this.wallDetectionStatus = 'Walls detected successfully!';

  } catch (error) {
    console.error('AI detection error:', error);
    this.wallDetectionStatus = 'AI detection failed. Please try again.';
  } finally {
    this.isDetectingWalls = false;
    this.uploadCdr.detectChanges();
  }
}
toggleEraser(): void {
  this.eraserMode = !this.eraserMode;
  this.brushMode = false;
  this.isPainting = false;
  this.selectionMode = false;
  this.isErasing = false;
  this.showOriginal = false;
}
toggleBrush(): void {
  this.brushMode = !this.brushMode;
  this.eraserMode = false;
  this.selectionMode = false;
  this.isErasing = false;
  this.isPainting = false;
  this.showOriginal = false;
}
paintWall(event: PointerEvent): void {
  if (!this.brushMode || !this.isPainting) return;

  const svg = event.currentTarget as SVGSVGElement;
  const rect = svg.getBoundingClientRect();

  if (!rect.width || !rect.height) return;

  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;

  if (x < 0 || x > 100 || y < 0 || y > 100) return;

  this.brushPoints.push({
    x: x,
    y: y,
    size: this.brushSize
  });
}

erasePaint(event: PointerEvent): void {
  if (!this.eraserMode || !this.isErasing) return;

  const svg = event.currentTarget as SVGSVGElement;
  const rect = svg.getBoundingClientRect();

  if (!rect.width || !rect.height) return;

  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;

  this.erasedPoints.push({
    x: x,
    y: y,
    size: this.eraserSize
  });
}

startErasing(event: PointerEvent): void {
  if (!this.eraserMode) return;
  this.savePaintHistory();

  event.preventDefault();
  this.isErasing = true;

  const svg = event.currentTarget as SVGSVGElement;
  svg.setPointerCapture(event.pointerId);

  this.erasePaint(event);
}

stopErasing(): void {
  this.isErasing = false;
}

resetEraser(): void {
  this.erasedPoints = [];
  this.isErasing = false;
}
resetAI(): void {
  this.aiRequestId++;
  this.aiLoading = false;
  this.aiAnalyzed = false;
  this.aiError = '';
  this.aiRecommendations = [];
}

async saveProject(updateExisting = false): Promise<void> {
  const storageKey = this.getProjectStorageKey();
  const userId = this.currentUser?.uid;

  if (!this.uploadedImage) {
    alert('Please select a room first.');
    return;
  }

  const existingProject = updateExisting
    ? this.savedProjects.find(
        item => item.id === this.editingProjectId
      )
    : undefined;

  if (updateExisting && !existingProject) {
    alert('Please open an existing project first.');
    return;
  }

  const name = prompt(
    updateExisting
      ? 'Update your project name:'
      : 'Enter a name for your project:',
    this.editingProjectName || 'My Room Makeover'
  );

  if (!name || !name.trim()) return;

  const project = {
    id: existingProject?.id ?? Date.now(),
    cloudId: updateExisting
      ? this.editingCloudId || ''
      : '',
    name: name.trim(),
    image: this.uploadedImage,
    thumbnail: await this.createProjectThumbnail(),
    walls: JSON.parse(JSON.stringify(this.paintedWalls)),
    wallPoints: JSON.parse(JSON.stringify(this.wallPoints)),
    wallSelected: this.wallSelected,
    autoWallDetected: this.autoWallDetected,
    autoWallMask: this.autoWallMask,
    brushPoints: this.brushPoints.map(point => ({ ...point })),
    erasedPoints: this.erasedPoints.map(point => ({ ...point })),
    color: this.selectedColor,
    colorName: this.selectedName,
    opacity: this.opacity,
    finish: this.selectedFinish,
    createdAt: existingProject?.createdAt
      ?? new Date().toISOString()
  };

  if (
    storageKey !== this.getProjectStorageKey() ||
    userId !== this.currentUser?.uid ||
    (!this.currentUser && !this.isGuest)
  ) return;

  try {
    if (this.currentUser && !this.isGuest) {

      if (updateExisting) {

        if (!project.cloudId) {
          alert('Please reopen the project and try again.');
          return;
        }

        await this.projectService.updateProject(
          project.cloudId,
          project.name,
          project
        );

      } else {

        const response = await this.projectService.saveProject(
          project.name,
          project
        );

        project.cloudId = response.project._id;
      }
    }

    if (
      storageKey !== this.getProjectStorageKey() ||
      userId !== this.currentUser?.uid
    ) return;

    const projects = updateExisting
      ? this.savedProjects.map(item =>
          item.id === project.id ? project : item
        )
      : [...this.savedProjects, project];

    if (this.isGuest) {
      localStorage.setItem(
        storageKey,
        JSON.stringify(projects)
      );
    }

    this.savedProjects = projects;

    this.editingProjectId = project.id;
    this.editingCloudId = project.cloudId || null;
    this.editingProjectName = project.name;

    this.uploadCdr.detectChanges();

    alert(
      updateExisting
        ? 'Project updated successfully!'
        : 'Project saved successfully!'
    );

  } catch (error) {
    console.error('Project save failed:', error);
    alert('Unable to save project. Please try again.');
  }
}

private async createProjectThumbnail(): Promise<string> {
  const preview = document.querySelector('.image-editor');
  const image = preview?.querySelector('img');

  if (!preview || !image || !image.naturalWidth) {
    return this.uploadedImage || '';
  }

  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = Math.round(
    600 * preview.clientHeight / preview.clientWidth
  );

  const ctx = canvas.getContext('2d');

  if (!ctx) return this.uploadedImage || '';

  const scale = Math.min(
    canvas.width / image.naturalWidth,
    canvas.height / image.naturalHeight
  );

  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;

  ctx.fillStyle = '#ece9e1';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.drawImage(
    image,
    (canvas.width - width) / 2,
    (canvas.height - height) / 2,
    width,
    height
  );
  if (this.autoWallDetected && this.autoWallMask) {
  const maskImage = new Image();
  maskImage.src = this.autoWallMask;

  await maskImage.decode();

  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;

  const layerCtx = layer.getContext('2d');

  if (layerCtx) {
    layerCtx.drawImage(
      maskImage, 0, 0, layer.width, layer.height
    );

    layerCtx.fillStyle = 'white';

    for (const point of this.brushPoints) {
      layerCtx.beginPath();
      layerCtx.ellipse(
        point.x * layer.width / 100,
        point.y * layer.height / 100,
        point.size * layer.width / 1000,
        point.size * layer.height / 1000,
        0, 0, Math.PI * 2
      );
      layerCtx.fill();
    }

    layerCtx.globalCompositeOperation = 'destination-out';

    for (const point of this.erasedPoints) {
      layerCtx.beginPath();
      layerCtx.ellipse(
        point.x * layer.width / 100,
        point.y * layer.height / 100,
        point.size * layer.width / 1000,
        point.size * layer.height / 1000,
        0, 0, Math.PI * 2
      );
      layerCtx.fill();
    }

    layerCtx.globalCompositeOperation = 'source-in';
    layerCtx.fillStyle = this.selectedColor;
    layerCtx.fillRect(0, 0, layer.width, layer.height);

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = this.opacity / 100;
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
  }
}

  const walls = [...this.paintedWalls];

  if (this.wallSelected) {
    walls.push({
      points: this.wallPoints,
      color: this.selectedColor,
      opacity: this.opacity,
      finish: this.selectedFinish
    });
  }

  walls.forEach(wall => {
    if (wall.points.length < 3) return;

    ctx.beginPath();

    wall.points.forEach((point, index) => {
      const x = point.x * canvas.width / 100;
      const y = point.y * canvas.height / 100;

      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.closePath();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = wall.opacity / 100;
    ctx.fillStyle = wall.color;
    ctx.fill();
  });

  return canvas.toDataURL('image/jpeg', 0.85);
}
private extractDominantColors(
  pixels: number[][],
  k: number = 5
): number[][] {

  if (pixels.length === 0) {
    return [];
  }

  k = Math.min(k, pixels.length);

  let centroids = Array.from(
    { length: k },
    (_, i) => [...pixels[Math.floor(i * pixels.length / k)]]
  );

  for (let iteration = 0; iteration < 15; iteration++) {

    const clusters: number[][][] = Array.from(
      { length: k },
      () => []
    );

    for (const pixel of pixels) {

      let minDistance = Infinity;
      let closest = 0;

      centroids.forEach((center, index) => {

        const distance =
          Math.pow(pixel[0] - center[0], 2) +
          Math.pow(pixel[1] - center[1], 2) +
          Math.pow(pixel[2] - center[2], 2);

        if (distance < minDistance) {
          minDistance = distance;
          closest = index;
        }
      });

      clusters[closest].push(pixel);
    }

    centroids = clusters.map((cluster, index) => {

      if (cluster.length === 0) {
        return centroids[index];
      }

      return [0, 1, 2].map(channel =>
        Math.round(
          cluster.reduce(
            (sum, pixel) => sum + pixel[channel],
            0
          ) / cluster.length
        )
      );
    });
  }

  return centroids;
}
analyzeRoom(): void {

  if (!this.uploadedImage) {
    this.aiError = 'Please upload a room photo first.';
    return;
  }
  const requestId = ++this.aiRequestId;

  this.aiLoading = true;
  this.aiAnalyzed = false;
  this.aiError = '';
  this.aiRecommendations = [];

  const image = new Image();

  image.onload = () => {
    if (requestId !== this.aiRequestId) return;
    try {
      const canvas = document.createElement('canvas');

      canvas.width = 100;
      canvas.height = 100;

      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Canvas is unavailable.');
      }

      ctx.drawImage(image, 0, 0, 100, 100);

      const data = ctx.getImageData(0, 0, 100, 100).data;

      const pixels: number[][] = [];

      for (let i = 0; i < data.length; i += 16) {
        if (data[i + 3] > 200) {
          pixels.push([
            data[i],
            data[i + 1],
            data[i + 2]
          ]);
        }
      }

      const colors = this.extractDominantColors(pixels, 5);

      const names = [
        'Inspired Neutral',
        'Harmony Shade',
        'Signature Tone',
        'Soft Accent',
        'Designer Blend'
      ];

      this.aiRecommendations = colors.map((color, index) => {

        const softened = color.map(value =>
          Math.round(value * 0.75 + 255 * 0.25)
        );

        const hex = '#' + softened.map(value =>
          value.toString(16).padStart(2, '0')
        ).join('').toUpperCase();

        return {
          name: names[index],
          hex: hex
        };
      });

      this.aiAnalyzed = true;

    } catch {
      this.aiError = 'Unable to analyze this room image.';
    } finally {
  this.aiLoading = false;
  this.cdr.detectChanges();
}
  };

  image.onerror = () => {
    if (requestId !== this.aiRequestId) return;
  this.aiLoading = false;
  this.aiError = 'Unable to load the room image.';
  this.cdr.detectChanges();
};

  image.src = this.uploadedImage;
}
get instructionMessage(): string {

  if (!this.uploadedImage ||
    (!this.isDetectingWalls &&
     !this.selectionMode &&
     !this.autoWallDetected &&
     !this.wallSelected &&
     this.paintedWalls.length === 0)) {
  return 'Start by uploading your room photo or use the sample room. Then choose Manual Selection or AI Auto Paint to transform your walls.';
}

  if (this.isDetectingWalls) {
    return 'AI is analysing your room and detecting wall areas. Please wait...';
  }

  if (this.showOriginal) {
    return 'You are viewing the original room. Click After to preview your painted design.';
  }

  if (this.brushMode) {
    return 'Drag over missed wall areas to apply paint. Adjust the brush size for precision. Use Undo to correct mistakes.';
  }

  if (this.eraserMode) {
    return 'Drag over unwanted painted areas to remove paint. Use Undo or Redo to adjust your corrections.';
  }

  if (this.selectionMode) {
    return 'Click the wall corners in order. Select at least 3 points, then click Finish Selection.';
  }

  if (this.wallSelected) {
    return 'Choose your colour, intensity and finish. Click Save Wall when you are happy with your design.';
  }

  if (this.autoWallDetected) {
    return 'AI wall detection completed! Explore colours and finishes. Use Paint Brush, Eraser, Undo and Redo to refine your design.';
  }

  if (this.paintedWalls.length > 0) {
    return 'Great! Select another wall, compare Before and After, or download your completed design.';
  }

  return 'Click AI Auto Paint for automatic wall detection or Select Wall for manual painting.';
}

get polygonPoints(): string {
  return this.wallPoints
    .map(point => `${point.x},${point.y}`)
    .join(' ');
}

onImageSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image.');
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    alert('Please choose an image smaller than 10 MB.');
    return;
  }

  const reader = new FileReader();

 reader.onload = () => {
  this.clearAllWalls();
  this.resetAI();
  this.resetEditingProject();
  this.paintHistory = [];
this.paintRedoHistory = [];
this.brushPoints = [];
this.erasedPoints = [];
  this.uploadedImage = reader.result as string;
  this.uploadCdr.detectChanges();
};
  reader.readAsDataURL(file);
}

  shades: Shade[] = [

    { name: 'Soft Sand', hex: '#D9C8B5' },
    { name: 'Warm Ivory', hex: '#F1E6D2' },
    { name: 'Sage Green', hex: '#A8B5A0' },
    { name: 'Dusty Rose', hex: '#C99B98' },
    { name: 'Ocean Blue', hex: '#829EAD' },
    { name: 'Terracotta', hex: '#BC755B' },
    { name: 'Olive', hex: '#858B63' },
    { name: 'Cloud White', hex: '#F5F3ED' },
    { name: 'Charcoal', hex: '#454545' },
    { name: 'Lavender', hex: '#B5A4C8' },
    { name: 'Peach', hex: '#E9B99C' },
    { name: 'Misty Grey', hex: '#B8B9B5' }
  ];
  get filteredShades(): Shade[] {
  const categories: Record<string, string[]> = {
    'Neutrals': [
      'Soft Sand',
      'Warm Ivory',
      'Cloud White',
      'Misty Grey'
    ],
    'Nature': [
      'Sage Green',
      'Olive',
      'Ocean Blue'
    ],
    'Pastels': [
      'Dusty Rose',
      'Lavender',
      'Peach'
    ],
    'Bold': [
      'Terracotta',
      'Charcoal'
    ]
  };

  if (this.activeCollection === 'All Shades') {
    return this.shades;
  }

  return this.shades.filter(shade =>
    (categories[this.activeCollection] || [])
      .includes(shade.name)
  );
}

  collections = [
    { name: 'All Shades' },
    { name: 'Neutrals' },
    { name: 'Nature' },
    { name: 'Pastels' },
    { name: 'Bold' }
  ];

  selectShade(shade: Shade): void {
  if (
    this.selectedColor === shade.hex &&
    this.selectedName === shade.name
  ) return;

  this.savePaintHistory();

  this.selectedColor = shade.hex;
  this.selectedName = shade.name;
  this.applied = false;
}

  resetColor(): void {
    this.selectedColor = '#D9C8B5';
    this.selectedName = 'Soft Sand';
    this.opacity = 85;
    this.applied = false;
  }

  chooseCollection(name: string): void {
    this.activeCollection = name;
  }
}
