import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AIServicesService {
  private readonly logger = new Logger(AIServicesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async sendMessage(userId: string, message: string, conversationId?: string, context?: string) {
    let conversation;
    if (conversationId) {
      conversation = await this.prisma.aIConversation.findUnique({
        where: { id: conversationId },
      });
      if (!conversation) {
        conversation = await this.prisma.aIConversation.create({
          data: { userId, title: message.slice(0, 50), context },
        });
      }
    } else {
      conversation = await this.prisma.aIConversation.create({
        data: { userId, title: message.slice(0, 50), context },
      });
    }

    await this.prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'user',
        content: message,
        userId,
      },
    });

    // Simulate AI response - in production, call OpenAI/Anthropic API
    const aiResponse = `This is a simulated AI response to: "${message}". In production, this would call an LLM API.`;

    const aiMessage = await this.prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'assistant',
        content: aiResponse,
        userId,
      },
    });

    return {
      conversationId: conversation.id,
      message: aiMessage,
      response: aiResponse,
    };
  }

  async getConversations(userId: string) {
    return this.prisma.aIConversation.findMany({
      where: { userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getConversation(id: string) {
    return this.prisma.aIConversation.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  async deleteConversation(id: string) {
    await this.prisma.aIMessage.deleteMany({ where: { conversationId: id } });
    return this.prisma.aIConversation.delete({ where: { id } });
  }

  async analyzeResume(resumeText: string) {
    // Simulated resume analysis - in production, use AI API
    return {
      skills: ['JavaScript', 'TypeScript', 'React', 'Node.js'],
      experience: 5,
      education: ['Bachelor of Science in Computer Science'],
      suggestions: ['Add more detail about leadership experience'],
    };
  }

  async matchCandidate(candidateId: string, jobId: string) {
    const [candidate, job] = await Promise.all([
      this.prisma.candidate.findUnique({ where: { id: candidateId } }),
      this.prisma.job.findUnique({ where: { id: jobId } }),
    ]);

    if (!candidate || !job) {
      throw new Error('Candidate or job not found');
    }

    // Simulated matching logic
    const candidateSkills = candidate.skills || [];
    const jobSkills = (job.skills as string[]) || [];
    const matchingSkills = candidateSkills.filter((s) => jobSkills.includes(s));
    const matchScore = jobSkills.length > 0
      ? Math.round((matchingSkills.length / jobSkills.length) * 100)
      : 50;

    return {
      matchScore,
      matchingSkills,
      missingSkills: jobSkills.filter((s) => !candidateSkills.includes(s)),
      candidateId,
      jobId,
    };
  }

  async generateJobDescription(title: string, requirements: string) {
    // Simulated JD generation
    return {
      title,
      description: `We are looking for a skilled ${title} to join our team.`,
      responsibilities: [
        `Lead ${title} projects`,
        'Collaborate with cross-functional teams',
        'Mentor junior team members',
      ],
      requirements: requirements.split(',').map((r) => r.trim()),
      benefits: ['Competitive salary', 'Health insurance', 'Remote work options'],
    };
  }

  async generatePerformanceSummary(employeeId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        performanceReviews: { orderBy: { createdAt: 'desc' }, take: 3 },
        goals: { where: { status: 'COMPLETED' } },
      },
    });
    if (!employee) throw new Error('Employee not found');

    return {
      employeeName: `${employee.firstName} ${employee.lastName}`,
      completedGoals: employee.goals.length,
      recentReviews: employee.performanceReviews.map((r) => ({
        title: r.title,
        score: r.score,
        rating: r.rating,
      })),
      summary: `Performance analysis for ${employee.firstName} ${employee.lastName} with ${employee.goals.length} completed goals.`,
    };
  }
}
