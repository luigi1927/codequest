import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { AuthService } from './auth.service';
import {
  API_URL,
  AttemptResult,
  AvatarConfig,
  AvatarStudio,
  AvatarStudioItem,
  Challenge,
  Journey,
  LabCheckResult,
  LabDetail,
  LabRunResult,
  Language,
  Leaderboard,
  LearningPath,
  LevelDetail,
  LevelSummary,
  Mission,
  ModuleSummary,
  Reward,
  User,
} from './models';

export function errorMessage(error: unknown): string {
  const httpError = error as { error?: { error?: string } };
  return httpError?.error?.error ?? 'Algo salió mal. Intenta de nuevo.';
}

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  getLanguages(): Observable<Language[]> {
    return this.http.get<Language[]>(`${API_URL}/languages`);
  }

  getPaths(): Observable<LearningPath[]> {
    return this.http.get<LearningPath[]>(`${API_URL}/paths`);
  }

  getJourney(pathId: number): Observable<Journey> {
    return this.http.get<Journey>(`${API_URL}/paths/${pathId}/journey`);
  }

  getModules(slug: string): Observable<ModuleSummary[]> {
    return this.http
      .get<{ modules: ModuleSummary[] }>(`${API_URL}/languages/${slug}/modules`)
      .pipe(map((response) => response.modules));
  }

  getLevels(moduleId: number): Observable<{ module: ModuleSummary; levels: LevelSummary[] }> {
    return this.http.get<{ module: ModuleSummary; levels: LevelSummary[] }>(
      `${API_URL}/modules/${moduleId}/levels`,
    );
  }

  getLessons(levelId: number): Observable<LevelDetail> {
    return this.http.get<LevelDetail>(`${API_URL}/levels/${levelId}/lessons`);
  }

  getLab(levelId: number): Observable<LabDetail> {
    return this.http.get<LabDetail>(`${API_URL}/levels/${levelId}/lab`);
  }

  runLab(levelId: number, code: string): Observable<LabRunResult> {
    return this.http.post<LabRunResult>(`${API_URL}/levels/${levelId}/lab/run`, { code });
  }

  checkLab(levelId: number, code: string): Observable<LabCheckResult> {
    return this.http
      .post<LabCheckResult>(`${API_URL}/levels/${levelId}/lab/check`, { code })
      .pipe(
        tap((result) => {
          if (result.user) this.auth.setUser(result.user);
        }),
      );
  }

  getAvatarStudio(): Observable<AvatarStudio> {
    return this.http.get<AvatarStudio>(`${API_URL}/avatar-studio`);
  }

  saveAvatarConfig(config: AvatarConfig): Observable<{ config: AvatarConfig; user: User }> {
    return this.http
      .put<{ config: AvatarConfig; user: User }>(`${API_URL}/avatar-studio/config`, { config })
      .pipe(tap((result) => this.auth.setUser(result.user)));
  }

  buyAvatarItem(slug: string): Observable<{ item: AvatarStudioItem; user: User }> {
    return this.http
      .post<{ item: AvatarStudioItem; user: User }>(`${API_URL}/avatar-studio/items/${slug}/buy`, {})
      .pipe(tap((result) => this.auth.setUser(result.user)));
  }

  getMissions(): Observable<Mission[]> {
    return this.http.get<Mission[]>(`${API_URL}/users/me/missions`);
  }

  claimMission(key: string): Observable<{ mission: Mission; reward: Reward; user: User }> {
    return this.http
      .post<{ mission: Mission; reward: Reward; user: User }>(
        `${API_URL}/users/me/missions/${key}/claim`,
        {},
      )
      .pipe(tap((result) => this.auth.setUser(result.user)));
  }

  claimDailyChest(): Observable<{ reward: Reward; user: User; chestAvailable: boolean }> {
    return this.http
      .post<{ reward: Reward; user: User; chestAvailable: boolean }>(
        `${API_URL}/users/me/daily-chest`,
        {},
      )
      .pipe(tap((result) => this.auth.setUser(result.user)));
  }

  getLeaderboard(): Observable<Leaderboard> {
    return this.http.get<Leaderboard>(`${API_URL}/users/leaderboard`);
  }

  attemptChallenge(challenge: Challenge, answer: string): Observable<AttemptResult> {
    return this.http
      .post<AttemptResult>(`${API_URL}/challenges/${challenge.id}/attempt`, { answer })
      .pipe(tap((result) => this.auth.setUser(result.user)));
  }

  buyChallengeHint(challengeId: number): Observable<{ user: User; cost: number }> {
    return this.http
      .post<{ user: User; cost: number }>(`${API_URL}/challenges/${challengeId}/hint`, {})
      .pipe(tap((result) => this.auth.setUser(result.user)));
  }
}
