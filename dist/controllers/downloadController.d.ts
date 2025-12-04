import { Request, Response } from 'express';
export declare class DownloadController {
    download(req: Request, res: Response): Promise<void>;
    getStatus(req: Request, res: Response): Promise<void>;
    getAll(req: Request, res: Response): Promise<void>;
    private processDownload;
}
export declare const downloadController: DownloadController;
//# sourceMappingURL=downloadController.d.ts.map