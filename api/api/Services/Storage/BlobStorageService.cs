
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace api.Services.Storage
{
    public class BlobStorageService
    {
        private readonly BlobServiceClient _blobServiceClient;

        public BlobStorageService(BlobServiceClient blobServiceClient)
        {
            _blobServiceClient = blobServiceClient;
        }

        public async Task<string> UploadImageAsync(
            Stream fileStream,
            string contentType)
        {
            var extension = contentType.ToLowerInvariant() switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/webp" => ".webp",
                "image/gif" => ".gif",
                _ => throw new ArgumentException("Unsupported image type.")
            };

            var containerClient =
                _blobServiceClient.GetBlobContainerClient("post-images");

            var uniqueFileName = $"{Guid.NewGuid()}{extension}";
            var blobClient = containerClient.GetBlobClient(uniqueFileName);

            await blobClient.UploadAsync(
                fileStream,
                new BlobUploadOptions
                {
                    HttpHeaders = new BlobHttpHeaders
                    {
                        ContentType = contentType
                    }
                });

            return blobClient.Uri.ToString();
        }

        public async Task DeleteImageAsync(string imageUrl)
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
                return;

            if (!Uri.TryCreate(imageUrl, UriKind.Absolute, out var uri))
                return;

            var containerClient =
                _blobServiceClient.GetBlobContainerClient("post-images");

            var containerUri = containerClient.Uri;

            var expectedPath = containerUri.AbsolutePath.TrimEnd('/') + "/";

            // Only allow deletion from own post-images container.
            if (uri.Host != containerUri.Host ||
                !uri.AbsolutePath.StartsWith(
                    expectedPath,
                    StringComparison.OrdinalIgnoreCase))
            {
                return;
            }

            var blobName = Uri.UnescapeDataString(
                Path.GetFileName(uri.AbsolutePath));

            if (string.IsNullOrWhiteSpace(blobName))
                return;

            var blobClient = containerClient.GetBlobClient(blobName);

            await blobClient.DeleteIfExistsAsync();
        }
    }
}
