import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, computed, ElementRef, signal, viewChild } from '@angular/core';

type Step = 'intro' | 'countdown' | 'reveal' | 'yes' | 'maybe';

interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements AfterViewInit {
  /// Config
  readonly fromName = 'Sara';
  readonly toName = 'Rita';
  readonly photoUrl = 'assets/sara-rita.jpeg';
  readonly secondsTotal = 10;

  // State
  readonly step = signal<Step>('intro');
  readonly secondsLeft = signal<number>(this.secondsTotal);

  // Confetti
  readonly confettiCanvas = viewChild<ElementRef<HTMLCanvasElement>>('confettiCanvas');
  private confettiParticles: Confetti[] = [];
  private animationFrameId: number | null = null;

  private timer: ReturnType<typeof setInterval> | null = null;

  ngAfterViewInit(): void {
    // Initialize when needed
  }

  readonly progress = computed(() => {
    const left = this.secondsLeft();
    return Math.max(0, Math.min(1, left / this.secondsTotal));
  });

  readonly headline = computed(() => {
    switch (this.step()) {
      case 'intro': return `${this.toName}.`;
      case 'countdown': return 'Só um instante…';
      case 'reveal': return 'Uma pergunta especial.';
      case 'yes': return '🎉 Sim!!!';
      case 'maybe': return 'Sem pressões.';
      default: return '';
    }
  });

  readonly subline = computed(() => {
    switch (this.step()) {
      case 'intro': return `Tenho uma coisa especial para te dizer!<br>É só carregares aqui. ✨`;
      case 'countdown': return ``;
      case 'reveal': return `Quero mesmo que faças parte do dia mais importante da minha vida.`;
      case 'yes': return `Estou tão feliz! 💕 Vais ser a melhor madrinha de sempre.`;
      case 'maybe': return `Quando estiveres pronta, eu estou aqui. 🌸`;
      default: return '';
    }
  });

  start(): void {
    if (this.step() !== 'intro') return;

    this.step.set('countdown');
    this.secondsLeft.set(this.secondsTotal);

    this.clearTimer();
    this.timer = setInterval(() => {
      const next = this.secondsLeft() - 1;
      this.secondsLeft.set(next);

      if (next <= 0) {
        this.clearTimer();
        this.step.set('reveal');
      }
    }, 1000);
  }

  answerYes(): void {
    this.step.set('yes');
    this.launchConfetti();
  }

  answerMaybe(): void {
    this.step.set('maybe');
  }

  restart(): void {
    this.clearTimer();
    this.stopConfetti();
    this.secondsLeft.set(this.secondsTotal);
    this.step.set('intro');
  }

  private clearTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private launchConfetti(): void {
    const canvas = this.confettiCanvas()?.nativeElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Premium colors - gold and rose
    const colors = ['#d4af37', '#f4e4c1', '#ff69b4', '#ffb6d9', '#ffc0cb', '#f7cad0', '#ffffff'];
    this.confettiParticles = [];

    // Create more confetti for luxury effect
    for (let i = 0; i < 200; i++) {
      this.confettiParticles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 15
      });
    }

    this.animateConfetti(canvas, ctx);
  }

  private animateConfetti(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): void {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.confettiParticles.forEach((p, index) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.vy += 0.05; // gravity

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      
      // Create gradient for each confetti piece
      const gradient = ctx.createLinearGradient(-8, -8, 8, 8);
      gradient.addColorStop(0, p.color);
      gradient.addColorStop(1, p.color + '99'); // semi-transparent
      
      ctx.fillStyle = gradient;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fillRect(-8, -8, 16, 16);
      ctx.restore();

      // Remove particles that are off screen
      if (p.y > canvas.height + 50) {
        this.confettiParticles.splice(index, 1);
      }
    });

    if (this.confettiParticles.length > 0) {
      this.animationFrameId = requestAnimationFrame(() => 
        this.animateConfetti(canvas, ctx)
      );
    }
  }

  private stopConfetti(): void {
    this.confettiParticles = [];
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  ngOnDestroy(): void {
    this.clearTimer();
    this.stopConfetti();
  }
}
